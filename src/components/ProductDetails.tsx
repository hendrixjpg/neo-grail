import React, { useState, useEffect } from 'react';
import { ArrowLeft, Heart, ShoppingBag, Plus, Minus, ShieldCheck, Truck, RefreshCcw } from 'lucide-react';
import { motion } from 'motion/react';
import { Product, ColorOption } from '../types';
import { PRODUCTS } from '../data';

interface ProductDetailsProps {
  product: Product;
  onBack: () => void;
  onAddToCart: (product: Product, size: string, color: ColorOption) => void;
  onToggleWishlist: (product: Product) => void;
  isWishlisted: boolean;
  onProductClick: (product: Product) => void;
  allProducts?: Product[];
}

export default function ProductDetails({
  product,
  onBack,
  onAddToCart,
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
    onAddToCart(product, selectedSize, selectedColor);
    setAddedNotification(true);
    setTimeout(() => {
      setAddedNotification(false);
    }, 2500);
  };

  // Filter similar items based on Category
  const searchList = allProducts || PRODUCTS;
  const similarProducts = searchList.filter(
    (p) => p.category === product.category && p.id !== product.id
  ).slice(0, 3);

  return (
    <div className="bg-white text-black min-h-screen py-8 sm:py-12" id="product-details-container">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Back Button */}
        <button
          onClick={onBack}
          className="group inline-flex items-center gap-2 text-xs font-mono uppercase tracking-widest text-gray-400 hover:text-black mb-8 transition font-bold"
          id="product-details-back-btn"
        >
          <ArrowLeft className="w-4 h-4 transition-transform group-hover:-translate-x-1" />
          BACK TO HUNT
        </button>

        {/* Core Detail Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 mb-16">
          
          {/* Gallery View */}
          <div className="lg:col-span-7 flex flex-col gap-4" id="details-gallery">
            
            {/* Active Display Stage */}
            <div className="aspect-[3/4] bg-gray-50 border border-gray-100 rounded-3xl overflow-hidden relative">
              <img
                src={activeImage}
                alt={product.name}
                className="w-full h-full object-cover object-center"
                referrerPolicy="no-referrer"
                id="details-active-img"
              />
              
              {/* Category Badge overlay */}
              {product.isNew && (
                <span className="absolute top-6 left-6 px-3 py-1 bg-blue-600 text-white text-xs font-sans font-bold tracking-widest rounded-full uppercase shadow-sm">
                  CURATED DROP
                </span>
              )}
            </div>

            {/* Thumbnail Selectors */}
            <div className="grid grid-cols-3 gap-3" id="details-gallery-thumbs">
              {product.images.map((image, index) => (
                <button
                  key={index}
                  onClick={() => setActiveImage(image)}
                  className={`aspect-[3/4] rounded-2xl bg-gray-50 overflow-hidden border transition-all ${
                    activeImage === image ? 'border-blue-600 ring-1 ring-blue-600 scale-95' : 'border-gray-100 opacity-60 hover:opacity-100'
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
                  className="px-2 py-0.5 border border-gray-100 bg-gray-50 text-gray-400 font-mono text-[9px] uppercase tracking-widest rounded-md font-bold"
                >
                  {tag}
                </span>
              ))}
            </div>

            {/* Title */}
            {product.vendorName && (
              <span className="text-[10px] font-sans font-black tracking-widest text-blue-600 uppercase block mb-1.5">
                DESIGNED BY {product.vendorName}
              </span>
            )}
            <h1 className="text-2xl sm:text-3xl md:text-4xl font-sans font-black tracking-tight uppercase text-black leading-tight mb-3" id="details-title">
              {product.name}
            </h1>



            {/* Price section */}
            <div className="flex items-baseline gap-3 border-b border-gray-100 pb-6 mb-6" id="details-pricing">
              <span className="text-3xl font-sans font-black text-black">GH₵{product.price}</span>
              {product.originalPrice && (
                <span className="text-lg text-gray-400 line-through font-sans">GH₵{product.originalPrice}</span>
              )}
            </div>

            {/* Short description */}
            <p className="text-gray-500 font-sans text-sm leading-relaxed mb-6">
              {product.description}
            </p>

            {/* Options configuration form */}
            <div className="space-y-6 border-b border-gray-100 pb-8 mb-8">
              
              {/* Color options */}
              <div>
                <span className="block text-xs font-sans font-bold uppercase tracking-widest text-gray-400 mb-3">
                  Color: <span className="text-black font-black">{selectedColor.name}</span>
                </span>
                <div className="flex gap-3">
                  {product.colors.map((color) => (
                    <button
                      key={color.name}
                      onClick={() => setSelectedColor(color)}
                      className={`w-8 h-8 rounded-full border transition-all relative ${
                        selectedColor.name === color.name ? 'ring-2 ring-blue-600 ring-offset-2 ring-offset-white scale-110' : 'border-gray-100'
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
                    <span className="text-xs font-sans font-bold uppercase tracking-widest text-gray-400">
                      Sizing: <span className="text-black font-black">{selectedSize || "Select Sizing"}</span>
                    </span>
                    <button
                      onClick={() => alert("Size Chart:\nS: Chest 36-38, Waist 30-32\nM: Chest 38-40, Waist 32-34\nL: Chest 40-42, Waist 34-36\nXL: Chest 42-44, Waist 36-38")}
                      className="text-[10px] font-mono text-blue-600 underline hover:text-black uppercase tracking-wider font-bold"
                    >
                      Size Guide
                    </button>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {product.sizes.map((size) => (
                      <button
                        key={size}
                        onClick={() => setSelectedSize(size)}
                        className={`h-11 min-w-11 px-3 rounded-xl font-mono text-xs uppercase border transition-all ${
                          selectedSize === size
                            ? 'bg-black border-black text-white font-black'
                            : 'bg-white border-gray-100 text-gray-500 hover:border-gray-300 hover:text-black'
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
                <span className="block text-xs font-sans font-bold uppercase tracking-widest text-gray-400 mb-3">
                  Quantity
                </span>
                <div className="inline-flex items-center bg-gray-50 border border-gray-100 rounded-xl px-2 py-1">
                  <button
                    onClick={() => handleQuantityChange('dec')}
                    className="p-2 text-gray-400 hover:text-black transition"
                    aria-label="Decrease quantity"
                  >
                    <Minus className="w-3.5 h-3.5" />
                  </button>
                  <span className="w-12 text-center text-sm font-mono font-bold text-black">
                    {quantity}
                  </span>
                  <button
                    onClick={() => handleQuantityChange('inc')}
                    className="p-2 text-gray-400 hover:text-black transition"
                    aria-label="Increase quantity"
                  >
                    <Plus className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

            </div>

            {/* Call to action add and wishlist buttons */}
            <div className="flex gap-4 mb-8" id="details-actions">
              <button
                onClick={handleAddBagSubmit}
                className="flex-grow py-4 bg-black text-white hover:bg-blue-600 font-sans text-xs uppercase font-bold tracking-widest rounded-2xl transition duration-300 flex items-center justify-center gap-3 shadow-lg shadow-black/10"
                id="details-add-to-bag-btn"
              >
                <ShoppingBag className="w-4 h-4" />
                ADD TO SHOPPING BAG
              </button>

              <button
                onClick={() => onToggleWishlist(product)}
                className={`p-4 rounded-2xl border transition duration-300 ${
                  isWishlisted
                    ? 'bg-rose-500 border-rose-500 text-white'
                    : 'bg-white border-gray-100 text-gray-400 hover:text-black hover:border-gray-300 shadow-sm'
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
                className="mb-6 p-4 rounded-xl bg-blue-50 border border-blue-200 text-blue-600 text-xs font-mono uppercase tracking-wider flex items-center gap-2"
              >
                <ShieldCheck className="w-4 h-4" />
                Success: {quantity}x item(s) secured in shopping bag.
              </motion.div>
            )}

            {/* Quality specs list */}
            <div className="space-y-3.5 border-t border-gray-100 pt-6">
              <div className="flex items-center gap-3 text-xs font-sans text-gray-400">
                <Truck className="w-4.5 h-4.5 text-blue-600" />
                <span>Express courier shipping. Insured and traceable.</span>
              </div>
              <div className="flex items-center gap-3 text-xs font-sans text-gray-400">
                <RefreshCcw className="w-4.5 h-4.5 text-blue-600" />
                <span>30-day hassle-free returns. Label included.</span>
              </div>
            </div>

          </div>

        </div>

        {/* Detailed specifications checklist */}
        <div className="border-t border-gray-100 pt-12 mb-16" id="product-specifications">
          <h2 className="text-lg font-sans font-black uppercase tracking-wider text-black mb-6">
            Fabrication & Details
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-4">
            {product.details.map((detail, index) => (
              <div key={index} className="flex items-start gap-3 border-b border-gray-100/60 pb-3">
                <span className="font-mono text-xs text-blue-600 font-bold">0{index + 1} /</span>
                <p className="text-gray-500 font-sans text-xs tracking-wide">{detail}</p>
              </div>
            ))}
          </div>
        </div>



        {/* Similar product recommendations carousel */}
        {similarProducts.length > 0 && (
          <div className="border-t border-gray-100 pt-12" id="similar-items-section">
            <h2 className="text-lg font-sans font-black uppercase tracking-wider text-black mb-6">
              You May Also Like
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
              {similarProducts.map((simProd) => {
                return (
                  <div
                    key={simProd.id}
                    onClick={() => onProductClick(simProd)}
                    className="group bg-white border border-gray-100 rounded-3xl p-4 cursor-pointer transition hover:border-gray-200 flex flex-col hover:shadow-lg hover:shadow-gray-50"
                  >
                    <div className="aspect-[3/4] bg-gray-50 rounded-2xl overflow-hidden relative mb-3">
                      <img
                        src={simProd.images[0]}
                        alt={simProd.name}
                        className="w-full h-full object-cover object-center group-hover:scale-105 transition duration-500"
                        referrerPolicy="no-referrer"
                      />
                    </div>
                    <span className="text-[9px] font-mono tracking-widest text-gray-400 uppercase mb-1 font-bold">{simProd.category}</span>
                    <h3 className="font-sans font-bold text-xs text-black uppercase group-hover:text-blue-600 transition-colors line-clamp-1 mb-2">
                      {simProd.name}
                    </h3>
                    <div className="flex items-center gap-2 mt-auto">
                      <span className="text-xs font-sans font-black text-black">GH₵{simProd.price}</span>
                      {simProd.originalPrice && (
                        <span className="text-[10px] text-gray-400 line-through">GH₵{simProd.originalPrice}</span>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

      </div>
    </div>
  );
}
