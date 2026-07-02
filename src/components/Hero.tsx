import React from 'react';
import { ArrowUpRight, TrendingUp, ShieldCheck, Zap } from 'lucide-react';
import { motion } from 'motion/react';
import { HERO_IMAGE } from '../data';

interface HeroProps {
  onShopClick: () => void;
}

export default function Hero({ onShopClick }: HeroProps) {
  return (
    <div className="relative bg-white overflow-hidden" id="hero-section">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 md:py-20">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          
          {/* Left Column: Copywriting & Editorial Messaging */}
          <div className="lg:col-span-7 relative z-10">
            
            {/* Premium Large Typography */}
            <motion.h1
              initial={{ opacity: 0, y: 25 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.1 }}
              className="text-6xl sm:text-7xl md:text-8xl font-sans font-black tracking-tighter uppercase leading-[0.85] mb-6 text-black"
              id="hero-title"
            >
              ATHLETIC <br />
              ELEVATION.<br />
              <span className="text-zinc-300 font-black">NEO.GRAIL</span>
            </motion.h1>

            {/* Intro Copy */}
            <motion.p
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.2 }}
              className="text-zinc-600 text-sm md:text-base leading-relaxed mb-8 max-w-lg font-sans font-medium"
              id="hero-description"
            >
              Explore premium active sportswear and luxury street apparel. Meticulously designed with heavy-drape fabrics, sleek aerodynamic profiles, and zero-compromise West African craftsmanship.
            </motion.p>

            {/* Double action buttons */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.3 }}
              className="flex flex-wrap gap-3.5 items-center mb-12"
              id="hero-actions"
            >
              <button
                onClick={onShopClick}
                className="group px-8 py-4 bg-black hover:bg-zinc-800 text-white font-sans text-xs uppercase font-extrabold tracking-wider rounded-full transition-all flex items-center gap-2"
                id="hero-shop-now-btn"
              >
                Shop Collection
                <ArrowUpRight className="w-4 h-4 transition-transform group-hover:translate-x-1 group-hover:-translate-y-1 text-white" />
              </button>
              <button
                onClick={() => {
                  const trendingSection = document.getElementById('featured-collections');
                  if (trendingSection) {
                    trendingSection.scrollIntoView({ behavior: 'smooth' });
                  }
                }}
                className="px-8 py-4 bg-transparent text-black font-sans text-xs uppercase font-extrabold tracking-wider rounded-full border border-zinc-200 hover:border-black hover:bg-zinc-50 transition-all duration-300"
                id="hero-lookbook-btn"
              >
                View Lookbook
              </button>
            </motion.div>

          </div>

          {/* Right Column: Highlight Product Portrait */}
          <div className="lg:col-span-5 flex justify-center">
            <motion.div
              initial={{ opacity: 0, scale: 0.98 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.8, delay: 0.2 }}
              className="relative w-full max-w-md aspect-[3/4] bg-zinc-100 rounded-3xl overflow-hidden border border-zinc-100 shadow-sm hover:shadow-md transition-all duration-500 animate-fade-in"
              id="hero-image-container"
            >
              <img
                src={HERO_IMAGE}
                alt="NEO.GRAIL Athletics"
                className="w-full h-full object-cover object-center transform hover:scale-105 transition-transform duration-700"
                referrerPolicy="no-referrer"
                id="hero-bg-img"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent pointer-events-none" />
              <div className="absolute bottom-6 left-6 text-white font-sans">
                <span className="text-[10px] font-bold uppercase tracking-wider text-orange-400 block mb-1">MEMBERS FIRST DROP</span>
                <h4 className="text-sm font-black uppercase tracking-tight">Aero Tech Blazer</h4>
              </div>
            </motion.div>
          </div>

        </div>

        {/* Feature Highlights Grid */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 1, delay: 0.5 }}
          className="grid grid-cols-1 sm:grid-cols-3 gap-6 border-t border-zinc-100 pt-10 mt-12"
          id="hero-features"
        >
          <div className="flex flex-col gap-2.5 p-6 bg-zinc-50 rounded-2xl">
            <div className="flex items-center gap-2 text-zinc-950">
              <Zap className="w-4 h-4 text-orange-500" />
              <h3 className="text-xs font-sans font-extrabold tracking-wide uppercase">HEAVYWEIGHT APPAREL</h3>
            </div>
            <p className="text-xs text-zinc-500 font-sans font-medium leading-relaxed">
              Meticulously spun loopback cotton for raw architectural volume, supreme warmth, and structural athletic rigidity.
            </p>
          </div>

          <div className="flex flex-col gap-2.5 p-6 bg-zinc-50 rounded-2xl">
            <div className="flex items-center gap-2 text-zinc-950">
              <TrendingUp className="w-4 h-4 text-orange-500" />
              <h3 className="text-xs font-sans font-extrabold tracking-wide uppercase">ELITE CRAFTSMANSHIP</h3>
            </div>
            <p className="text-xs text-zinc-500 font-sans font-medium leading-relaxed">
              Crafted in limited production runs to reduce waste and ensure meticulous finishing on every single silhouette.
            </p>
          </div>

          <div className="flex flex-col gap-2.5 p-6 bg-zinc-50 rounded-2xl">
            <div className="flex items-center gap-2 text-zinc-950">
              <ShieldCheck className="w-4 h-4 text-orange-500" />
              <h3 className="text-xs font-sans font-extrabold tracking-wide uppercase">EXPRESS SHIPPING</h3>
            </div>
            <p className="text-xs text-zinc-500 font-sans font-medium leading-relaxed">
              Fully insured metropolitan dispatch services. Speed across any terrain with secure real-time tracking protocols.
            </p>
          </div>
        </motion.div>

      </div>
    </div>
  );
}
