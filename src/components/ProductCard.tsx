import React, { useState } from 'react';
import { Heart, ShoppingBag, Sparkles } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { Product, ColorOption } from '../types';

interface ProductCardProps {
  key?: string;
  product: Product;
  onProductClick: (product: Product) => void;
  onAddToCart: (product: Product, size: string, color: ColorOption) => void;
  onToggleWishlist: (product: Product) => void;
  isWishlisted: boolean;
}

export default function ProductCard({
  product,
  onProductClick,
  onAddToCart,
  onToggleWishlist,
  isWishlisted,
}: ProductCardProps) {
  const [hovered, setHovered] = useState(false);
  const [selectedQuickSize, setSelectedQuickSize] = useState<string>('');
  const [showQuickSizes, setShowQuickSizes] = useState(false);

  const discountPercent = product.originalPrice
    ? Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100)
    : 0;

  const handleQuickAddClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (product.sizes.length === 1) {
      onAddToCart(product, product.sizes[0], product.colors[0]);
    } else {
      setShowQuickSizes(true);
    }
  };

  const selectSizeAndAdd = (e: React.MouseEvent, size: string) => {
    e.stopPropagation();
    onAddToCart(product, size, product.colors[0]);
    setShowQuickSizes(false);
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 15 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-50px' }}
      transition={{ duration: 0.5 }}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => {
        setHovered(false);
        setShowQuickSizes(false);
      }}
      className="group relative flex flex-col bg-white border border-gray-100 rounded-3xl overflow-hidden cursor-pointer transition-all duration-300 hover:border-gray-200 hover:shadow-lg hover:shadow-gray-100"
      onClick={() => onProductClick(product)}
      id={`product-card-${product.id}`}
    >
      {/* Product Image Stage */}
      <div className="relative aspect-[3/4] bg-[#F3F4F6] overflow-hidden" id={`product-img-container-${product.id}`}>
        
        {/* Toggle Wishlist button */}
        <button
          onClick={(e) => {
            e.stopPropagation();
            onToggleWishlist(product);
          }}
          className={`absolute top-4 right-4 z-20 p-2.5 rounded-full border transition-all duration-300 ${
            isWishlisted
              ? 'bg-blue-600 border-blue-600 text-white'
              : 'bg-white/80 border-gray-200/50 text-black hover:bg-black hover:text-white hover:border-black shadow-sm'
          }`}
          id={`product-wishlist-btn-${product.id}`}
          aria-label="Toggle Wishlist"
        >
          <Heart className={`w-4 h-4 ${isWishlisted ? 'fill-current' : ''}`} />
        </button>

        {/* Dynamic badge triggers */}
        <div className="absolute top-4 left-4 z-20 flex flex-col gap-1.5" id={`product-badges-${product.id}`}>
          {product.isNew && (
            <span className="px-2.5 py-1 text-[9px] font-sans font-black tracking-widest bg-blue-600 text-white rounded-full uppercase shadow-sm">
              NEW
            </span>
          )}
          {product.isBestSeller && (
            <span className="px-2.5 py-1 text-[9px] font-sans font-black tracking-widest bg-black text-white rounded-full uppercase shadow-sm">
              BEST
            </span>
          )}
          {discountPercent > 0 && (
            <span className="px-2.5 py-1 text-[9px] font-sans font-black tracking-widest bg-rose-500 text-white rounded-full uppercase shadow-sm">
              -{discountPercent}%
            </span>
          )}
        </div>

        {/* Primary/Secondary Image Swap */}
        <img
          src={hovered && product.images[1] ? product.images[1] : product.images[0]}
          alt={product.name}
          className="w-full h-full object-cover object-center transition-all duration-700 ease-out group-hover:scale-105"
          referrerPolicy="no-referrer"
          id={`product-img-${product.id}`}
        />

        {/* Absolute Quick-Size Overlay Menu */}
        <AnimatePresence>
          {showQuickSizes && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 10 }}
              className="absolute inset-x-0 bottom-0 bg-white/95 backdrop-blur-md p-4 border-t border-gray-100 z-30"
              onClick={(e) => e.stopPropagation()}
              id={`quick-add-sizes-${product.id}`}
            >
              <div className="text-[10px] font-mono uppercase tracking-widest text-gray-400 mb-2 text-center">
                Select Sizing For Quick-Add
              </div>
              <div className="flex flex-wrap justify-center gap-2">
                {product.sizes.map((size) => (
                  <button
                    key={size}
                    onClick={(e) => selectSizeAndAdd(e, size)}
                    className="h-8 min-w-8 px-2 border border-gray-200 rounded-md text-xs font-mono text-black hover:bg-blue-600 hover:text-white hover:border-blue-600 transition"
                  >
                    {size}
                  </button>
                ))}
              </div>
              <button
                onClick={(e) => { e.stopPropagation(); setShowQuickSizes(false); }}
                className="mt-3 text-[10px] font-mono uppercase text-center w-full text-gray-400 hover:text-black transition"
              >
                Cancel
              </button>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Hover quick add action trigger */}
        {!showQuickSizes && (
          <div className="absolute inset-x-4 bottom-4 z-10 translate-y-12 opacity-0 group-hover:translate-y-0 group-hover:opacity-100 transition-all duration-300">
            <button
              onClick={handleQuickAddClick}
              className="w-full py-3 bg-black text-white font-sans text-[10px] tracking-widest font-bold uppercase rounded-xl hover:bg-blue-600 transition-colors flex items-center justify-center gap-2 shadow-lg shadow-black/10"
              id={`product-quick-add-${product.id}`}
            >
              <ShoppingBag className="w-3.5 h-3.5" />
              QUICK ADD
            </button>
          </div>
        )}

      </div>

      {/* Product Information Body */}
      <div className="p-5 flex flex-col flex-grow" id={`product-info-body-${product.id}`}>
        
        {/* Category */}
        <div className="flex items-center justify-between text-[10px] font-mono tracking-widest text-gray-400 uppercase mb-1">
          <span>{product.category}</span>
        </div>

        {/* Vendor Brand Signature */}
        {product.vendorName && (
          <span className="text-[9px] font-sans font-black tracking-widest text-blue-600 uppercase block mb-1">
            BY {product.vendorName}
          </span>
        )}

        {/* Title */}
        <h3 className="font-sans font-bold text-xs tracking-wider text-black uppercase group-hover:text-blue-600 transition-colors line-clamp-2 min-h-10 mb-3" id={`product-title-${product.id}`}>
          {product.name}
        </h3>

        {/* Pricing */}
        <div className="flex items-baseline gap-2.5 mt-auto" id={`product-pricing-${product.id}`}>
          <span className="font-sans font-black text-sm text-black">
            GH₵{product.price}
          </span>
          {product.originalPrice && (
            <span className="font-sans text-xs text-gray-400 line-through">
              GH₵{product.originalPrice}
            </span>
          )}
        </div>

      </div>
    </motion.div>
  );
}
