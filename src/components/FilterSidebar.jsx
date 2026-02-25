import { useState } from 'react';
import { categories, frameShapes, lensTypes } from '../data/products';

export default function FilterSidebar({ filters, onChange }) {
    const [priceRange, setPriceRange] = useState(filters.maxPrice || 500);

    const toggleFilter = (type, value) => {
        const current = filters[type] || [];
        const next = current.includes(value)
            ? current.filter((v) => v !== value)
            : [...current, value];
        onChange({ ...filters, [type]: next });
    };

    const handlePriceChange = (e) => {
        const val = Number(e.target.value);
        setPriceRange(val);
        onChange({ ...filters, maxPrice: val });
    };

    const isActive = (type, value) => (filters[type] || []).includes(value);

    return (
        <aside className="w-full lg:w-[240px] shrink-0 space-y-8">
            {/* Header */}
            <div className="border-b border-white/[0.06] pb-4">
                <h2 className="font-mono text-xs tracking-[0.2em] text-muted uppercase">Filter</h2>
            </div>

            {/* Category */}
            <div>
                <h3 className="font-mono text-[10px] tracking-[0.2em] text-muted uppercase mb-4">Category</h3>
                <div className="space-y-2">
                    {categories.map((cat) => (
                        <button
                            key={cat}
                            onClick={() => toggleFilter('category', cat)}
                            className={`block w-full text-left font-sans text-sm transition-colors duration-300 py-1 px-3 border-l ${isActive('category', cat)
                                    ? 'text-accent border-accent'
                                    : 'text-muted border-transparent hover:text-off-white hover:border-white/20'
                                }`}
                        >
                            {cat}
                        </button>
                    ))}
                </div>
            </div>

            {/* Frame Shape */}
            <div>
                <h3 className="font-mono text-[10px] tracking-[0.2em] text-muted uppercase mb-4">Frame Shape</h3>
                <div className="space-y-2">
                    {frameShapes.map((shape) => (
                        <button
                            key={shape}
                            onClick={() => toggleFilter('frameShape', shape)}
                            className={`block w-full text-left font-sans text-sm transition-colors duration-300 py-1 px-3 border-l ${isActive('frameShape', shape)
                                    ? 'text-accent border-accent'
                                    : 'text-muted border-transparent hover:text-off-white hover:border-white/20'
                                }`}
                        >
                            {shape}
                        </button>
                    ))}
                </div>
            </div>

            {/* Lens Type */}
            <div>
                <h3 className="font-mono text-[10px] tracking-[0.2em] text-muted uppercase mb-4">Lens Type</h3>
                <div className="space-y-2">
                    {lensTypes.map((lens) => (
                        <button
                            key={lens}
                            onClick={() => toggleFilter('lensType', lens)}
                            className={`block w-full text-left font-sans text-sm transition-colors duration-300 py-1 px-3 border-l ${isActive('lensType', lens)
                                    ? 'text-accent border-accent'
                                    : 'text-muted border-transparent hover:text-off-white hover:border-white/20'
                                }`}
                        >
                            {lens}
                        </button>
                    ))}
                </div>
            </div>

            {/* Price Range */}
            <div>
                <h3 className="font-mono text-[10px] tracking-[0.2em] text-muted uppercase mb-4">
                    Price Range — <span className="text-accent">${priceRange}</span>
                </h3>
                <input
                    type="range"
                    min="100"
                    max="500"
                    step="10"
                    value={priceRange}
                    onChange={handlePriceChange}
                    className="w-full"
                    aria-label="Max price"
                />
                <div className="flex justify-between font-mono text-[10px] text-muted mt-1">
                    <span>$100</span>
                    <span>$500</span>
                </div>
            </div>

            {/* Clear filters */}
            <button
                onClick={() => {
                    onChange({ category: [], frameShape: [], lensType: [], maxPrice: 500 });
                    setPriceRange(500);
                }}
                className="font-mono text-xs tracking-widest uppercase text-muted hover:text-off-white transition-colors duration-300 border border-white/[0.08] px-4 py-2 w-full"
            >
                Clear All
            </button>
        </aside>
    );
}
