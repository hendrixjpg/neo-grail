import React, { useState, useEffect } from 'react';
import { ArrowLeft, ArrowRight, Heart, ShoppingBag, Plus, Minus, ShieldCheck, Truck, RefreshCcw } from 'lucide-react';
import { motion } from 'motion/react';
import { Product, ColorOption } from '../types';
import { PRODUCTS } from '../data';
import ProductCard from './ProductCard';

interface ProductDetailsProps {
  product: Product;
  onBack: () => void;
  onAddToCart: (product: Product, size: string, color: ColorOption, quantity?: number) => void;
  onBuyNow?: (product: Product, size: string, color: ColorOption, quantity?: number) => void;
  onToggleWishlist: (product: Product) => void;
  isWishlisted: boolean;
  onProductClick: (product: Product) => void;
  allProducts?: Product[];
}

export default function ProductDetails({
  product,
  onBack,
  onAddToCart,
  onBuyNow,
  onToggleWishlist,
  isWishlisted,
  onProductClick,
  allProducts,
}: ProductDetailsProps) {
  const [activeImage, setActiveImage] = useState<string>(product.images[0]);
  const [selectedSize, setSelectedSize] = useState<string>('');
  const [selectedColor, setSelectedColor] = useState<ColorOption>(product.colors[0]);
  const [quantity, setQuantity] = useState<number>(1);
  const [addedNotification, setAddedNotification] = useState<boolean>(false);

  // Update when product changes
  useEffect(() => {
    setActiveImage(product.images[0]);
    setSelectedSize(product.sizes[0] !== 'One Size' ? '' : 'One Size');
    setSelectedColor(product.colors[0]);
    setQuantity(1);
  }, [product]);

  const handleQuantityChange = (type: 'inc' | 'dec') => {
    if (type === 'inc') {
      setQuantity((prev) => prev + 1);
    } else {
      setQuantity((prev) => (prev > 1 ? prev - 1 : 1));
    }
  };

  const handleAddBagSubmit = () => {
    if (!selectedSize) {
      alert("Please select a size first!");
      return;
    }
    onAddToCart(product, selectedSize, selectedColor, quantity);
    setAddedNotification(true);
    setTimeout(() => {
      setAddedNotification(false);
    }, 2500);
  };

  const handleBuyNowSubmit = () => {
    if (!selectedSize) {
      alert("Please select a size first!");
      return;
    }
    if (onBuyNow) {
      onBuyNow(product, selectedSize, selectedColor, quantity);
    } else {
      onAddToCart(product, selectedSize, selectedColor, quantity);
    }
  };

  // Filter similar items based on Category
  const searchList = allProducts || PRODUCTS;
  const similarProducts = searchList.filter(
    (p) => p.category === product.category && p.id !== product.id
  ).slice(0, 4);

  return (
    <div className="bg-white text-black min-h-screen py-8 sm:py-12" id="product-details-container">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Back Button */}
        <button
          onClick={onBack}
          className="group inline-flex items-center gap-2 text-xs font-sans uppercase tracking-wider text-zinc-400 hover:text-black mb-8 transition font-extrabold"
          id="product-details-back-btn"
        >
          <ArrowLeft className="w-4 h-4 transition-transform group-hover:-translate-x-1" />
          Back to Products
        </button>

        {/* Core Detail Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 mb-16">
          
          {/* Gallery View */}
          <div className="lg:col-span-7 flex flex-col gap-4" id="details-gallery">
            
            {/* Active Display Stage */}
            <div className="aspect-[3/4] bg-zinc-50 border border-zinc-100 rounded-3xl overflow-hidden relative">
              <img
                src={activeImage}
                alt={product.name}
                className="w-full h-full object-cover object-center animate-fade-in"
                referrerPolicy="no-referrer"
                id="details-active-img"
              />
              
              {/* Category Badge overlay */}
              {product.isNew && (
                <span className="absolute top-6 left-6 px-3 py-1 bg-black text-white text-[10px] font-sans font-extrabold tracking-wider rounded-full uppercase shadow-sm">
                  NEW RELEASE
                </span>
              )}
            </div>

            {/* Thumbnail Selectors */}
            <div className="grid grid-cols-3 gap-3" id="details-gallery-thumbs">
              {product.images.map((image, index) => (
                <button
                  key={index}
                  onClick={() => setActiveImage(image)}
                  className={`aspect-[3/4] rounded-2xl bg-zinc-50 overflow-hidden border transition-all ${
                    activeImage === image ? 'border-black ring-1 ring-black scale-95' : 'border-zinc-200 opacity-60 hover:opacity-100'
                  }`}
                >
                  <img
                    src={image}
                    alt={`Thumbnail ${index + 1}`}
                    className="w-full h-full object-cover object-center"
                    referrerPolicy="no-referrer"
                  />
                </button>
              ))}
            </div>

          </div>

          {/* Configuration panel */}
          <div className="lg:col-span-5 flex flex-col justify-start" id="details-config">
            
            {/* Meta Tags */}
            <div className="flex flex-wrap gap-2 mb-4">
              {product.tags.map((tag) => (
                <span
                  key={tag}
                  className="px-2.5 py-1 bg-zinc-100 text-zinc-600 font-sans text-[10px] uppercase tracking-wider rounded-md font-bold"
                >
                  {tag}
                </span>
              ))}
            </div>

            {/* Title */}
            {product.vendorName && (
              <span className="text-xs font-sans font-extrabold tracking-wide text-orange-600 uppercase block mb-1.5">
                {product.vendorName}
              </span>
            )}
            <h1 className="text-2xl sm:text-3xl md:text-4xl font-sans font-black tracking-tight text-zinc-950 leading-tight mb-3" id="details-title">
              {product.name}
            </h1>

            {/* Price section */}
            <div className="flex items-baseline gap-3 border-b border-zinc-100 pb-6 mb-6" id="details-pricing">
              <span className="text-3xl font-sans font-extrabold text-zinc-950">GH₵{product.price}</span>
              {product.originalPrice && (
                <span className="text-lg text-zinc-400 line-through font-sans">GH₵{product.originalPrice}</span>
              )}
            </div>

            {/* Short description */}
            <p className="text-zinc-600 font-sans text-sm leading-relaxed mb-6 font-medium">
              {product.description}
            </p>

            {/* Options configuration form */}
            <div className="space-y-6 border-b border-zinc-100 pb-8 mb-8">
              
              {/* Color options */}
              <div>
                <span className="block text-xs font-sans font-extrabold uppercase tracking-wide text-zinc-500 mb-3">
                  Color: <span className="text-zinc-950 font-bold">{selectedColor.name}</span>
                </span>
                <div className="flex gap-3">
                  {product.colors.map((color) => (
                    <button
                      key={color.name}
                      onClick={() => setSelectedColor(color)}
                      className={`w-8 h-8 rounded-full border transition-all relative ${
                        selectedColor.name === color.name ? 'ring-2 ring-black ring-offset-2 ring-offset-white scale-110' : 'border-zinc-200'
                      }`}
                      style={{ backgroundColor: color.value }}
                      title={color.name}
                    />
                  ))}
                </div>
              </div>

              {/* Sizing options */}
              {product.sizes[0] !== 'One Size' && (
                <div>
                  <div className="flex justify-between items-center mb-3">
                    <span className="text-xs font-sans font-extrabold uppercase tracking-wide text-zinc-500">
                      Sizing: <span className="text-zinc-950 font-bold">{selectedSize || "Select Sizing"}</span>
                    </span>
                    <button
                      onClick={() => alert("Size Chart:\nS: Chest 36-38, Waist 30-32\nM: Chest 38-40, Waist 32-34\nL: Chest 40-42, Waist 34-36\nXL: Chest 42-44, Waist 36-38")}
                      className="text-[11px] font-sans text-zinc-800 underline hover:text-black uppercase tracking-wider font-extrabold"
                    >
                      Size Guide
                    </button>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {product.sizes.map((size) => (
                      <button
                        key={size}
                        onClick={() => setSelectedSize(size)}
                        className={`h-11 min-w-11 px-3 rounded-xl font-sans text-xs uppercase border transition-all ${
                          selectedSize === size
                            ? 'bg-black border-black text-white font-extrabold'
                            : 'bg-white border-zinc-200 text-zinc-700 hover:border-black hover:text-black'
                        }`}
                      >
                        {size}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Quantity selectors */}
              <div>
                <span className="block text-xs font-sans font-extrabold uppercase tracking-wide text-zinc-500 mb-3">
                  Quantity
                </span>
                <div className="inline-flex items-center bg-zinc-50 border border-zinc-100 rounded-full px-2 py-1">
                  <button
                    onClick={() => handleQuantityChange('dec')}
                    className="p-2 text-zinc-500 hover:text-black transition"
                    aria-label="Decrease quantity"
                  >
                    <Minus className="w-3.5 h-3.5" />
                  </button>
                  <span className="w-12 text-center text-sm font-sans font-bold text-zinc-900">
                    {quantity}
                  </span>
                  <button
                    onClick={() => handleQuantityChange('inc')}
                    className="p-2 text-zinc-500 hover:text-black transition"
                    aria-label="Increase quantity"
                  >
                    <Plus className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

            </div>

            {/* Call to action add and wishlist buttons */}
            <div className="flex flex-col sm:flex-row gap-3 mb-8" id="details-actions">
              <button
                onClick={handleAddBagSubmit}
                className="flex-grow sm:flex-1 py-4 bg-white border border-zinc-200 hover:border-black text-black hover:bg-zinc-50 font-sans text-xs uppercase font-extrabold tracking-wider rounded-full transition duration-300 flex items-center justify-center gap-2 shadow-sm"
                id="details-add-to-bag-btn"
              >
                <ShoppingBag className="w-4 h-4" />
                Add to Bag
              </button>

              <button
                onClick={handleBuyNowSubmit}
                className="flex-grow sm:flex-1 py-4 bg-black text-white hover:bg-zinc-800 font-sans text-xs uppercase font-extrabold tracking-wider rounded-full transition duration-300 flex items-center justify-center gap-2 shadow-sm"
                id="details-buy-now-btn"
              >
                <ArrowRight className="w-4 h-4" />
                Buy Now
              </button>

              <button
                onClick={() => onToggleWishlist(product)}
                className={`p-4 rounded-full border transition duration-300 shrink-0 flex items-center justify-center ${
                  isWishlisted
                    ? 'bg-black border-black text-white'
                    : 'bg-white border-zinc-200 text-zinc-400 hover:text-black hover:border-black shadow-sm'
                }`}
                id="details-wishlist-btn"
                aria-label="Add to Wishlist"
              >
                <Heart className={`w-5 h-5 ${isWishlisted ? 'fill-current' : ''}`} />
              </button>
            </div>

            {/* Added Bag alert notification popup */}
            {addedNotification && (
              <motion.div
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="mb-6 p-4 rounded-xl bg-zinc-50 border border-zinc-100 text-zinc-900 text-xs font-sans font-semibold uppercase tracking-wider flex items-center gap-2"
              >
                <ShieldCheck className="w-4 h-4 text-emerald-500" />
                Success: {quantity}x item(s) secured in shopping bag.
              </motion.div>
            )}

            {/* Quality specs list */}
            <div className="space-y-3.5 border-t border-zinc-100 pt-6">
              <div className="flex items-center gap-3 text-xs font-sans font-medium text-zinc-500">
                <Truck className="w-5 h-5 text-zinc-900" />
                <span>Express courier shipping. Insured and traceable.</span>
              </div>
              <div className="flex items-center gap-3 text-xs font-sans font-medium text-zinc-500">
                <RefreshCcw className="w-5 h-5 text-zinc-900" />
                <span>30-day hassle-free returns. Label included.</span>
              </div>
            </div>

          </div>

        </div>

        {/* Detailed specifications checklist */}
        <div className="border-t border-zinc-100 pt-12 mb-16" id="product-specifications">
          <h2 className="text-lg font-sans font-extrabold uppercase tracking-wide text-zinc-900 mb-6">
            Fabrication & Details
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-4">
            {product.details.map((detail, index) => (
              <div key={index} className="flex items-start gap-3 border-b border-zinc-100/60 pb-3">
                <span className="font-sans text-xs text-zinc-400 font-extrabold">0{index + 1} /</span>
                <p className="text-zinc-600 font-sans text-xs font-medium tracking-wide">{detail}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Similar product recommendations carousel */}
        {similarProducts.length > 0 && (
          <div className="border-t border-zinc-100 pt-12" id="similar-items-section">
            <h2 className="text-lg font-sans font-extrabold uppercase tracking-wide text-zinc-900 mb-6">
              You May Also Like
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {similarProducts.map((simProd) => {
                return (
                  <ProductCard
                    key={simProd.id}
                    product={simProd}
                    onProductClick={onProductClick}
                    onAddToCart={onAddToCart}
                    onToggleWishlist={onToggleWishlist}
                    isWishlisted={isWishlisted}
                  />
                );
              })}
            </div>
          </div>
        )}

      </div>
    </div>
  );
}
