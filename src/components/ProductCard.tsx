import React, { useState } from 'react';
import { Heart, ShoppingBag } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { Product, ColorOption } from '../types';

interface ProductCardProps {
  key?: string;
  product: Product;
  onProductClick: (product: Product) => void;
  onAddToCart: (product: Product, size: string, color: ColorOption, quantity?: number) => void;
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
      initial={{ opacity: 0, y: 10 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-50px' }}
      transition={{ duration: 0.4 }}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => {
        setHovered(false);
        setShowQuickSizes(false);
      }}
      className="group relative flex flex-col bg-white overflow-hidden cursor-pointer transition-all duration-300"
      onClick={() => onProductClick(product)}
      id={`product-card-${product.id}`}
    >
      {/* Product Image Stage */}
      <div className="relative aspect-[3/4] bg-zinc-50 overflow-hidden" id={`product-img-container-${product.id}`}>
        
        {/* Toggle Wishlist button */}
        <button
          onClick={(e) => {
            e.stopPropagation();
            onToggleWishlist(product);
          }}
          className={`absolute top-4 right-4 z-20 p-2.5 rounded-full shadow-sm transition-all duration-300 bg-white ${
            isWishlisted ? 'text-black scale-105' : 'text-zinc-400 hover:text-black hover:scale-105'
          }`}
          id={`product-wishlist-btn-${product.id}`}
          aria-label="Toggle Wishlist"
        >
          <Heart className={`w-4 h-4 ${isWishlisted ? 'fill-black text-black' : ''}`} />
        </button>

        {/* Dynamic badge triggers */}
        <div className="absolute top-4 left-4 z-20 flex flex-col gap-1" id={`product-badges-${product.id}`}>
          {product.isNew && (
            <span className="text-[10px] font-sans font-bold tracking-tight text-orange-600 bg-transparent uppercase">
              New Release
            </span>
          )}
          {product.isBestSeller && (
            <span className="text-[10px] font-sans font-bold tracking-tight text-zinc-900 bg-transparent uppercase">
              Best Seller
            </span>
          )}
          {discountPercent > 0 && (
            <span className="text-[10px] font-sans font-bold tracking-tight text-rose-600 bg-transparent uppercase">
              {discountPercent}% Off
            </span>
          )}
        </div>

        {/* Primary/Secondary Image Swap */}
        <img
          src={hovered && product.images[1] ? product.images[1] : product.images[0]}
          alt={product.name}
          className="w-full h-full object-cover object-center transition-all duration-700 ease-out group-hover:scale-102"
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
              className="absolute inset-x-0 bottom-0 bg-white p-4 border-t border-zinc-100 z-30"
              onClick={(e) => e.stopPropagation()}
              id={`quick-add-sizes-${product.id}`}
            >
              <div className="text-[9px] font-sans uppercase tracking-wider text-zinc-400 mb-2 text-center font-bold">
                Select Size
              </div>
              <div className="flex flex-wrap justify-center gap-1.5">
                {product.sizes.map((size) => (
                  <button
                    key={size}
                    onClick={(e) => selectSizeAndAdd(e, size)}
                    className="h-8 min-w-8 px-2 border border-zinc-200 rounded-md text-xs font-sans font-semibold text-black hover:border-black transition"
                  >
                    {size}
                  </button>
                ))}
              </div>
              <button
                onClick={(e) => { e.stopPropagation(); setShowQuickSizes(false); }}
                className="mt-3 text-[10px] font-sans uppercase text-center w-full text-zinc-400 hover:text-black transition tracking-wider font-bold"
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
              className="w-full py-2.5 bg-white/90 backdrop-blur-md text-black border border-zinc-200 font-sans text-xs tracking-wider font-extrabold uppercase rounded-full hover:bg-black hover:text-white hover:border-black transition-all flex items-center justify-center gap-2 shadow-sm"
              id={`product-quick-add-${product.id}`}
            >
              <ShoppingBag className="w-4 h-4" />
              Quick Add
            </button>
          </div>
        )}

      </div>

      {/* Product Information Body */}
      <div className="pt-3 pb-5 flex flex-col flex-grow bg-white" id={`product-info-body-${product.id}`}>
        
        {/* Category */}
        <div className="flex items-center justify-between text-xs font-sans text-zinc-400 uppercase mb-1">
          <span>{product.category}</span>
        </div>

        {/* Vendor Brand Signature */}
        {product.vendorName && (
          <span className="text-[10px] font-sans font-extrabold tracking-wider text-zinc-500 uppercase block mb-1">
            {product.vendorName}
          </span>
        )}

        {/* Title */}
        <h3 className="font-sans font-medium text-sm tracking-tight text-zinc-900 hover:text-zinc-500 transition-colors line-clamp-2 mb-1" id={`product-title-${product.id}`}>
          {product.name}
        </h3>

        {/* Pricing */}
        <div className="flex items-baseline gap-2.5 mt-1" id={`product-pricing-${product.id}`}>
          <span className="font-sans font-semibold text-sm text-zinc-900">
            GH₵{product.price}
          </span>
          {product.originalPrice && (
            <span className="font-sans text-xs text-zinc-400 line-through">
              GH₵{product.originalPrice}
            </span>
          )}
        </div>

      </div>
    </motion.div>
  );
}
