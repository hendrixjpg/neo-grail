import React from 'react';
import { SlidersHorizontal, RotateCcw, Check } from 'lucide-react';
import { CATEGORIES, SIZES, COLORS } from '../data';

interface FiltersProps {
  selectedCategory: string;
  setSelectedCategory: (category: string) => void;
  selectedSize: string;
  setSelectedSize: (size: string) => void;
  selectedColor: string;
  setSelectedColor: (color: string) => void;
  priceRange: [number, number];
  setPriceRange: (range: [number, number]) => void;
  onClearFilters: () => void;
}

export default function Filters({
  selectedCategory,
  setSelectedCategory,
  selectedSize,
  setSelectedSize,
  selectedColor,
  setSelectedColor,
  priceRange,
  setPriceRange,
  onClearFilters,
}: FiltersProps) {
  const maxPrice = 300;

  return (
    <div className="bg-white border border-gray-100 rounded-3xl p-6 h-fit" id="filters-sidebar">
      
      {/* Title & Clear Action */}
      <div className="flex items-center justify-between border-b border-gray-100 pb-5 mb-5" id="filters-header">
        <div className="flex items-center gap-2">
          <SlidersHorizontal className="w-4 h-4 text-blue-600" />
          <h2 className="text-xs font-sans font-black uppercase tracking-widest text-black">
            Filters
          </h2>
        </div>
        <button
          onClick={onClearFilters}
          className="flex items-center gap-1.5 text-[10px] font-mono uppercase tracking-wider text-gray-400 hover:text-black transition-colors font-bold"
          id="filters-clear-btn"
        >
          <RotateCcw className="w-3 h-3" />
          RESET
        </button>
      </div>

      <div className="space-y-6" id="filters-sections">
        
        {/* Category Filters */}
        <div>
          <h3 className="text-[10px] font-sans font-black uppercase tracking-widest text-gray-400 mb-3">
            Categories
          </h3>
          <div className="flex flex-col gap-1">
            {CATEGORIES.map((category) => (
              <button
                key={category}
                onClick={() => setSelectedCategory(category)}
                className={`text-left py-2 px-3 text-xs rounded-xl font-sans font-semibold transition-all ${
                  selectedCategory === category
                    ? 'bg-black text-white font-bold shadow-sm'
                    : 'text-gray-500 hover:text-black hover:bg-gray-50'
                }`}
                id={`filter-category-${category.toLowerCase()}`}
              >
                {category}
              </button>
            ))}
          </div>
        </div>

        {/* Size Filters */}
        <div>
          <h3 className="text-[10px] font-sans font-black uppercase tracking-widest text-gray-400 mb-3">
            Sizes
          </h3>
          <div className="grid grid-cols-4 gap-1.5">
            {SIZES.map((size) => (
              <button
                key={size}
                onClick={() => setSelectedSize(size)}
                className={`h-8 rounded-xl font-mono text-[10px] uppercase border transition-all ${
                  selectedSize === size
                    ? 'bg-blue-600 border-blue-600 text-white font-bold'
                    : 'bg-white border-gray-100 text-gray-500 hover:border-gray-300 hover:text-black'
                }`}
                id={`filter-size-${size.toLowerCase().replace(' ', '-')}`}
              >
                {size}
              </button>
            ))}
          </div>
        </div>

        {/* Color Filters */}
        <div>
          <h3 className="text-[10px] font-sans font-black uppercase tracking-widest text-gray-400 mb-3">
            Colors
          </h3>
          <div className="flex flex-wrap gap-2.5">
            {COLORS.map((color) => {
              const isSelected = selectedColor === color.name;
              return (
                <button
                  key={color.name}
                  onClick={() => setSelectedColor(color.name)}
                  className={`relative group flex items-center justify-center w-7 h-7 rounded-full border transition-all ${
                    isSelected ? 'ring-2 ring-blue-600 ring-offset-2 ring-offset-white scale-110' : 'border-gray-100'
                  }`}
                  style={{ backgroundColor: color.value }}
                  title={color.name}
                  id={`filter-color-${color.name.toLowerCase().replace('/', '-')}`}
                >
                  {color.name === 'All' && (
                    <span className="text-[9px] font-mono font-bold text-gray-400 group-hover:text-black transition">
                      ALL
                    </span>
                  )}
                  {isSelected && color.name !== 'All' && (
                    <Check className={`w-3.5 h-3.5 ${color.name === 'White/Slate' ? 'text-black' : 'text-white'}`} />
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* Price Slider Filters */}
        <div>
          <div className="flex justify-between items-center mb-3">
            <h3 className="text-[10px] font-sans font-black uppercase tracking-widest text-gray-400">
              Price Cap
            </h3>
            <span className="text-xs font-mono font-bold text-blue-600">
              GH₵{priceRange[0]} - GH₵{priceRange[1]}
            </span>
          </div>
          <div className="space-y-2">
            <input
              type="range"
              min="0"
              max={maxPrice}
              value={priceRange[1]}
              onChange={(e) => setPriceRange([priceRange[0], parseInt(e.target.value)])}
              className="w-full accent-blue-600 bg-gray-100 rounded-lg appearance-none h-1.5 cursor-pointer focus:outline-none"
              id="filter-price-slider"
            />
            <div className="flex justify-between text-[10px] font-mono text-gray-400">
              <span>GH₵0</span>
              <span>GH₵150</span>
              <span>GH₵{maxPrice}</span>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}
