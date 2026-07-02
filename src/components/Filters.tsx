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
    <div className="bg-white p-2 h-fit" id="filters-sidebar">
      
      {/* Title & Clear Action */}
      <div className="flex items-center justify-between border-b border-zinc-100 pb-4 mb-5" id="filters-header">
        <div className="flex items-center gap-2">
          <SlidersHorizontal className="w-4 h-4 text-black" />
          <h2 className="text-sm font-sans font-bold uppercase tracking-wide text-black">
            Filters
          </h2>
        </div>
        <button
          onClick={onClearFilters}
          className="flex items-center gap-1 text-[10px] font-sans uppercase tracking-wider text-zinc-400 hover:text-black transition-colors font-bold"
          id="filters-clear-btn"
        >
          <RotateCcw className="w-3 h-3" />
          Reset
        </button>
      </div>

      <div className="space-y-6" id="filters-sections">
        
        {/* Category Filters */}
        <div>
          <h3 className="text-xs font-sans font-extrabold uppercase tracking-wide text-zinc-800 mb-3">
            Categories
          </h3>
          <div className="flex flex-col gap-1.5">
            {CATEGORIES.map((category) => (
              <button
                key={category}
                onClick={() => setSelectedCategory(category)}
                className={`text-left py-1 text-sm font-sans transition-all ${
                  selectedCategory === category
                    ? 'text-black font-extrabold underline underline-offset-4 decoration-2'
                    : 'text-zinc-500 hover:text-black font-medium'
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
          <h3 className="text-xs font-sans font-extrabold uppercase tracking-wide text-zinc-800 mb-3">
            Sizes
          </h3>
          <div className="grid grid-cols-4 gap-1.5">
            {SIZES.map((size) => (
              <button
                key={size}
                onClick={() => setSelectedSize(size)}
                className={`h-9 rounded-md font-sans text-xs font-semibold border transition-all ${
                  selectedSize === size
                    ? 'bg-black border-black text-white font-extrabold'
                    : 'bg-white border-zinc-200 text-zinc-700 hover:border-black hover:text-black'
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
          <h3 className="text-xs font-sans font-extrabold uppercase tracking-wide text-zinc-800 mb-3">
            Colors
          </h3>
          <div className="flex flex-wrap gap-2">
            {COLORS.map((color) => {
              const isSelected = selectedColor === color.name;
              return (
                <button
                  key={color.name}
                  onClick={() => setSelectedColor(color.name)}
                  className={`relative group flex items-center justify-center w-8 h-8 rounded-full border transition-all ${
                    isSelected ? 'ring-2 ring-black ring-offset-2 ring-offset-white scale-110' : 'border-zinc-200'
                  }`}
                  style={{ backgroundColor: color.value }}
                  title={color.name}
                  id={`filter-color-${color.name.toLowerCase().replace('/', '-')}`}
                >
                  {color.name === 'All' && (
                    <span className="text-[9px] font-sans font-bold text-zinc-500 group-hover:text-black transition">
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
            <h3 className="text-xs font-sans font-extrabold uppercase tracking-wide text-zinc-800">
              Price Cap
            </h3>
            <span className="text-xs font-sans font-extrabold text-zinc-900 bg-zinc-100 rounded-md px-2 py-1">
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
              className="w-full accent-black bg-zinc-100 appearance-none h-1 cursor-pointer focus:outline-none"
              id="filter-price-slider"
            />
            <div className="flex justify-between text-[10px] font-sans text-zinc-400 font-semibold">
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
