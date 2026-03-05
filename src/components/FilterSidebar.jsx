import { useState } from 'react';
import { categories, frameShapes, lensTypes } from '../data/products';
import { useLanguage } from '../context/LanguageContext';

export default function FilterSidebar({ filters, onChange }) {
    const { t, language } = useLanguage();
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
        <aside className="w-full space-y-8">
            {/* Header */}
            <div className="border-b border-white/[0.06] pb-4">
                <h2 className="font-mono text-xs tracking-[0.2em] text-muted uppercase">{t('shop.filters')}</h2>
            </div>

            {/* Category */}
            <div>
                <h3 className="font-mono text-[10px] tracking-[0.2em] text-muted uppercase mb-4">{t('shop.category')}</h3>
                <div className="space-y-2">
                    {categories.map((cat) => (
                        <button
                            key={cat}
                            onClick={() => toggleFilter('category', cat)}
                            className={`block w-full text-[13px] font-sans transition-colors duration-300 py-1.5 px-3 border-l-2 ${language === 'ar' ? 'text-right border-r-2 border-l-0' : 'text-left'} ${isActive('category', cat)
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
                <h3 className="font-mono text-[10px] tracking-[0.2em] text-muted uppercase mb-4">{t('shop.frame_shape')}</h3>
                <div className="space-y-2">
                    {frameShapes.map((shape) => (
                        <button
                            key={shape}
                            onClick={() => toggleFilter('frameShape', shape)}
                            className={`block w-full text-[13px] font-sans transition-colors duration-300 py-1.5 px-3 border-l-2 ${language === 'ar' ? 'text-right border-r-2 border-l-0' : 'text-left'} ${isActive('frameShape', shape)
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
                <h3 className="font-mono text-[10px] tracking-[0.2em] text-muted uppercase mb-4">{t('shop.lens_type')}</h3>
                <div className="space-y-2">
                    {lensTypes.map((lens) => (
                        <button
                            key={lens}
                            onClick={() => toggleFilter('lensType', lens)}
                            className={`block w-full text-[13px] font-sans transition-colors duration-300 py-1.5 px-3 border-l-2 ${language === 'ar' ? 'text-right border-r-2 border-l-0' : 'text-left'} ${isActive('lensType', lens)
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
                    {t('shop.price_range')} — <span className="text-accent">{language === 'ar' ? `ر.س ${priceRange}` : `$${priceRange}`}</span>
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
                    <span>{language === 'ar' ? `ر.س 100` : `$100`}</span>
                    <span>{language === 'ar' ? `ر.س 500` : `$500`}</span>
                </div>
            </div>

            {/* Clear filters */}
            <button
                onClick={() => {
                    onChange({ category: [], frameShape: [], lensType: [], maxPrice: 500 });
                    setPriceRange(500);
                }}
                className="font-mono text-xs tracking-widest uppercase text-muted hover:text-off-white transition-colors duration-300 border border-white/[0.08] px-4 py-2 w-full mt-4"
            >
                {t('shop.clear_all')}
            </button>
        </aside>
    );
}
