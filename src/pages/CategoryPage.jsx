import { useState, useMemo, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { products } from '../data/products';
import ProductGrid from '../components/ProductGrid';
import { useLanguage } from '../context/LanguageContext';
import { useTheme } from '../context/ThemeContext';
import CategoryPageLight from './CategoryPageLight';

/* ── Reusable category filter sidebar ── */
function CategoryFilterSidebar({ filters, onChange, filterConfig }) {
    const { t, language } = useLanguage();
    const [priceRange, setPriceRange] = useState(filters.maxPrice || 500);

    const toggleFilter = (key, value) => {
        const current = filters[key] || [];
        const next = current.includes(value)
            ? current.filter((v) => v !== value)
            : [...current, value];
        onChange({ ...filters, [key]: next });
    };

    const handlePriceChange = (e) => {
        const val = Number(e.target.value);
        setPriceRange(val);
        onChange({ ...filters, maxPrice: val });
    };

    const isActive = (key, value) => (filters[key] || []).includes(value);

    return (
        <aside className="w-full space-y-8">
            <div className="border-b border-white/[0.06] pb-4">
                <h2 className="font-mono text-xs tracking-[0.2em] text-muted uppercase">{t('shop.filters')}</h2>
            </div>

            {filterConfig.map((group) => (
                <div key={group.key}>
                    <h3 className="font-mono text-[10px] tracking-[0.2em] text-muted uppercase mb-4">{t(group.labelKey)}</h3>
                    <div className="space-y-2">
                        {group.options.map((opt) => (
                            <button
                                key={opt}
                                onClick={() => toggleFilter(group.key, opt)}
                                className={`block w-full text-[13px] font-sans transition-colors duration-300 py-1.5 px-3 border-l-2 ${language === 'ar' ? 'text-right border-r-2 border-l-0' : 'text-left'} ${isActive(group.key, opt)
                                    ? 'text-accent border-accent'
                                    : 'text-muted border-transparent hover:text-off-white hover:border-white/20'
                                    }`}
                            >
                                {opt}
                            </button>
                        ))}
                    </div>
                </div>
            ))}

            {/* Price Range */}
            <div>
                <h3 className="font-mono text-[10px] tracking-[0.2em] text-muted uppercase mb-4">
                    {t('filter.price_range')} — <span className="text-accent">SAR {priceRange}</span>
                </h3>
                <input
                    type="range" min="25" max="500" step="5"
                    value={priceRange} onChange={handlePriceChange}
                    className="w-full" aria-label="Max price"
                />
                <div className="flex justify-between font-mono text-[10px] text-muted mt-1">
                    <span>SAR 25</span><span>SAR 500</span>
                </div>
            </div>

            {/* Clear */}
            <button
                onClick={() => {
                    const cleared = { maxPrice: 500 };
                    filterConfig.forEach((g) => { cleared[g.key] = []; });
                    onChange(cleared);
                    setPriceRange(500);
                }}
                className="font-mono text-xs tracking-widest uppercase text-muted hover:text-off-white transition-colors duration-300 border border-white/[0.08] px-4 py-2 w-full mt-4"
            >
                {t('shop.clear_all')}
            </button>
        </aside>
    );
}

/* ── Category page configurations ── */
const categoryConfigs = {
    eyeglasses: {
        productType: 'eyeglasses',
        heroImage: 'https://images.unsplash.com/photo-1574258495973-f010dfbb5371?w=1600&q=90',
        heroHeadlineKey: 'cat.eyeglasses_hero',
        heroSubKey: 'cat.eyeglasses_sub',
        titleKey: 'cat.eyeglasses_title',
        countKey: 'cat.showing_frames',
        seoTitle: 'Eyeglasses — EYEMOOD',
        filterConfig: [
            { key: 'frameShape', labelKey: 'filter.frame_shape', options: ['Round', 'Square', 'Cat-Eye', 'Rectangular', 'Oval'] },
            { key: 'gender', labelKey: 'filter.gender', options: ['Men', 'Women', 'Unisex'] },
            { key: 'lensType', labelKey: 'filter.lens_type', options: ['Clear', 'Anti-Reflective', 'Blue Light Block', 'Photochromic'] },
            { key: 'material', labelKey: 'filter.material', options: ['Acetate', 'Metal', 'Titanium', 'TR90'] },
        ],
    },
    sunglasses: {
        productType: 'sunglasses',
        heroImage: 'https://images.unsplash.com/photo-1511499767150-a48a237f0083?w=1600&q=90',
        heroHeadlineKey: 'cat.sunglasses_hero',
        heroSubKey: 'cat.sunglasses_sub',
        titleKey: 'cat.sunglasses_title',
        countKey: 'cat.showing_styles',
        seoTitle: 'Sunglasses — EYEMOOD',
        filterConfig: [
            { key: 'frameShape', labelKey: 'filter.frame_shape', options: ['Aviator', 'Wayfarer', 'Round', 'Cat-Eye', 'Shield', 'Wrap'] },
            { key: 'gender', labelKey: 'filter.gender', options: ['Men', 'Women', 'Unisex'] },
            { key: 'lensColor', labelKey: 'filter.lens_color', options: ['Black', 'Brown', 'Grey', 'Green', 'Mirror', 'Gradient'] },
        ],
    },
    accessories: {
        productType: 'accessories',
        heroImage: 'https://images.unsplash.com/photo-1556306535-0f09a537f0a3?w=1600&q=90',
        heroHeadlineKey: 'cat.accessories_hero',
        heroSubKey: 'cat.accessories_sub',
        titleKey: 'cat.accessories_title',
        countKey: 'cat.showing_items',
        seoTitle: 'Accessories — EYEMOOD',
        filterConfig: [
            { key: 'accessoryType', labelKey: 'filter.accessory_type', options: ['Cases', 'Cleaning Kits', 'Chains and Cords', 'Repair Kits', 'Lens Cloths'] },
        ],
    },
};

/* ── Main component ── */
export default function CategoryPage({ category }) {
    const { theme } = useTheme();
    if (theme === 'light') return <CategoryPageLight category={category} />;

    const config = categoryConfigs[category];
    const { t, language } = useLanguage();
    const [searchParams] = useSearchParams();

    // Build initial filter state from config
    const buildInitialFilters = () => {
        const f = { maxPrice: 500 };
        config.filterConfig.forEach((g) => { f[g.key] = []; });
        return f;
    };

    const [filters, setFilters] = useState(buildInitialFilters);
    const [search, setSearch] = useState('');
    const [sortBy, setSortBy] = useState('default');
    const [sidebarOpen, setSidebarOpen] = useState(false);

    // Reset filters when category changes
    useEffect(() => {
        setFilters(buildInitialFilters());
        setSearch('');
        setSortBy('default');
        setSidebarOpen(false);
    }, [category]);

    // SEO title
    useEffect(() => {
        document.title = config.seoTitle;
    }, [config.seoTitle]);

    const filteredProducts = useMemo(() => {
        let result = products.filter((p) => p.productType === config.productType);

        // Apply dynamic filters
        config.filterConfig.forEach((group) => {
            const selected = filters[group.key] || [];
            if (selected.length > 0) {
                result = result.filter((p) => selected.includes(p[group.key]));
            }
        });

        // Price
        result = result.filter((p) => p.price <= filters.maxPrice);

        // Search
        if (search.trim()) {
            const q = search.trim().toLowerCase();
            result = result.filter((p) =>
                p.name.toLowerCase().includes(q) ||
                p.description.toLowerCase().includes(q)
            );
        }

        // Sort
        if (sortBy === 'price-asc') result.sort((a, b) => a.price - b.price);
        if (sortBy === 'price-desc') result.sort((a, b) => b.price - a.price);
        if (sortBy === 'name') result.sort((a, b) => a.name.localeCompare(b.name));

        return result;
    }, [filters, search, sortBy, config, searchParams]);

    const activeFilterCount = config.filterConfig.reduce((sum, g) => sum + (filters[g.key]?.length || 0), 0) + (filters.maxPrice < 500 ? 1 : 0);

    const countText = t(config.countKey).replace('{count}', filteredProducts.length);

    return (
        <main className="min-h-screen">
            {/* ── Hero Banner ── */}
            <section className="relative w-full h-[50vh] md:h-[60vh] flex items-center justify-center overflow-hidden" style={{ marginTop: 0 }}>
                <img
                    src={config.heroImage}
                    alt=""
                    className="absolute inset-0 w-full h-full object-cover"
                    loading="eager"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/50 to-black/30" />
                <div className="relative z-10 text-center max-w-2xl px-6">
                    <h1 className="font-serif text-4xl md:text-6xl text-off-white mb-4 leading-tight">
                        {t(config.heroHeadlineKey)}
                    </h1>
                    <p className="font-sans text-sm md:text-base text-muted/80 max-w-lg mx-auto leading-relaxed">
                        {t(config.heroSubKey)}
                    </p>
                </div>
            </section>

            {/* ── Page Header ── */}
            <div className="max-w-[1440px] mx-auto px-6 md:px-10 py-10 md:py-12 border-b border-white/[0.06]">
                <h2 className="font-serif text-display-sm text-off-white">{t(config.titleKey)}</h2>
                <p className="font-sans text-sm text-muted mt-2">{countText}</p>
            </div>

            <div className="max-w-[1440px] mx-auto px-6 md:px-10 py-10">
                {/* Search + Sort bar */}
                <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-4 mb-8">
                    <div className="relative flex-1 max-w-md">
                        <svg width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.5" viewBox="0 0 24 24" className={`absolute ${language === 'ar' ? 'right-4 rtl-flip' : 'left-4'} top-1/2 -translate-y-1/2 text-muted`}>
                            <circle cx="11" cy="11" r="8" />
                            <path d="m21 21-4.35-4.35" />
                        </svg>
                        <input
                            type="text" value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            placeholder={t('search.placeholder')}
                            className={`w-full bg-surface border border-white/[0.08] text-off-white font-sans text-sm ${language === 'ar' ? 'pr-11 pl-4' : 'pl-11 pr-4'} py-3 outline-none focus:border-accent/50 transition-colors duration-300 placeholder-muted/40`}
                        />
                    </div>

                    {/* Mobile filter toggle */}
                    <button
                        onClick={() => setSidebarOpen(true)}
                        className="lg:hidden flex items-center gap-2 font-mono text-xs tracking-widest uppercase text-muted border border-white/[0.08] px-4 py-3 hover:border-accent/50 hover:text-accent transition-all duration-300 w-fit"
                    >
                        <svg width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.5" viewBox="0 0 24 24">
                            <line x1="3" y1="6" x2="21" y2="6" /><line x1="3" y1="12" x2="15" y2="12" /><line x1="3" y1="18" x2="9" y2="18" />
                        </svg>
                        {t('shop.filters')} {activeFilterCount > 0 && `(${activeFilterCount})`}
                    </button>

                    {/* Sort */}
                    <select
                        value={sortBy} onChange={(e) => setSortBy(e.target.value)}
                        className="bg-surface border border-white/[0.08] text-muted font-mono text-xs tracking-widest uppercase px-4 py-3 outline-none focus:border-accent/50 transition-colors duration-300 cursor-pointer"
                    >
                        <option value="default">{t('shop.sort_featured')}</option>
                        <option value="price-asc">{t('shop.sort_price_asc')}</option>
                        <option value="price-desc">{t('shop.sort_price_desc')}</option>
                        <option value="name">{t('shop.sort_name')}</option>
                    </select>
                </div>

                {/* Layout: sidebar + grid */}
                <div className="flex gap-10 items-start">
                    <div className="hidden lg:block lg:w-[240px] shrink-0">
                        <CategoryFilterSidebar filters={filters} onChange={setFilters} filterConfig={config.filterConfig} />
                    </div>

                    {/* Mobile sidebar drawer */}
                    {sidebarOpen && (
                        <>
                            <div className="always-dark-overlay fixed inset-0 z-[200] backdrop-blur-sm" onClick={() => setSidebarOpen(false)} />
                            <div className={`fixed top-0 h-full w-80 z-[201] bg-surface border-white/[0.06] p-8 overflow-y-auto ${language === 'ar' ? 'right-0 border-r' : 'left-0 border-l'}`}>
                                <div className="flex items-center justify-between mb-8">
                                    <h3 className="font-mono text-xs tracking-widest uppercase text-off-white">{t('shop.filters')}</h3>
                                    <button onClick={() => setSidebarOpen(false)} className="text-muted hover:text-off-white transition-colors duration-300">
                                        <svg width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.5" viewBox="0 0 24 24">
                                            <line x1="18" y1="6" x2="6" y2="18" /><line x1="6" y1="6" x2="18" y2="18" />
                                        </svg>
                                    </button>
                                </div>
                                <CategoryFilterSidebar filters={filters} onChange={setFilters} filterConfig={config.filterConfig} />
                            </div>
                        </>
                    )}

                    {/* Grid */}
                    <div className="flex-1 min-w-0">
                        <ProductGrid products={filteredProducts} />
                    </div>
                </div>
            </div>
        </main>
    );
}
