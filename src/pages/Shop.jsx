import { useState, useMemo, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { products } from '../data/products';
import ProductGrid from '../components/ProductGrid';
import FilterSidebar from '../components/FilterSidebar';
import { useLanguage } from '../context/LanguageContext';

export default function Shop() {
    const { t, language } = useLanguage();
    const [searchParams] = useSearchParams();
    const [filters, setFilters] = useState({
        category: [],
        frameShape: [],
        lensType: [],
        maxPrice: 500,
    });
    const [search, setSearch] = useState('');
    const [sortBy, setSortBy] = useState('default');
    const [sidebarOpen, setSidebarOpen] = useState(false);

    // Handle URL query params
    useEffect(() => {
        const cat = searchParams.get('category');
        const filter = searchParams.get('filter');
        if (cat) setFilters((f) => ({ ...f, category: [cat] }));
        if (filter === 'new') setSearch('');
        if (filter === 'bestseller') setSearch('');
    }, [searchParams]);

    const filteredProducts = useMemo(() => {
        let result = [...products];

        // URL filter
        const urlFilter = searchParams.get('filter');
        if (urlFilter === 'new') result = result.filter((p) => p.isNew);
        if (urlFilter === 'bestseller') result = result.filter((p) => p.isBestseller);

        // Category filter
        if (filters.category.length > 0) {
            result = result.filter((p) => filters.category.includes(p.category));
        }

        // Frame shape filter
        if (filters.frameShape.length > 0) {
            result = result.filter((p) => filters.frameShape.includes(p.frameShape));
        }

        // Lens type filter
        if (filters.lensType.length > 0) {
            result = result.filter((p) => filters.lensType.includes(p.lensType));
        }

        // Price filter
        result = result.filter((p) => p.price <= filters.maxPrice);

        // Search
        if (search.trim()) {
            const q = search.trim().toLowerCase();
            result = result.filter(
                (p) =>
                    p.name.toLowerCase().includes(q) ||
                    p.description.toLowerCase().includes(q) ||
                    p.frameShape.toLowerCase().includes(q) ||
                    p.category.toLowerCase().includes(q)
            );
        }

        // Sort
        if (sortBy === 'price-asc') result.sort((a, b) => a.price - b.price);
        if (sortBy === 'price-desc') result.sort((a, b) => b.price - a.price);
        if (sortBy === 'name') result.sort((a, b) => a.name.localeCompare(b.name));

        return result;
    }, [filters, search, sortBy, searchParams]);

    const activeFilterCount =
        filters.category.length + filters.frameShape.length + filters.lensType.length +
        (filters.maxPrice < 500 ? 1 : 0);

    return (
        <main className="min-h-screen pt-20 md:pt-24">
            {/* Page header */}
            <div className="max-w-[1440px] mx-auto px-6 md:px-10 py-12 border-b border-white/[0.06]">
                <p className="font-mono text-[10px] tracking-[0.3em] uppercase text-accent mb-2">{t('shop.collection_subtitle')}</p>
                <h1 className="font-serif text-display-sm text-off-white">{t('shop.all_eyewear')}</h1>
                <p className="font-sans text-sm text-muted mt-2">{filteredProducts.length} {t('shop.pieces')}</p>
            </div>

            <div className="max-w-[1440px] mx-auto px-6 md:px-10 py-10">
                {/* Search + Sort bar */}
                <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-4 mb-8">
                    {/* Search */}
                    <div className="relative flex-1 max-w-md">
                        <svg width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.5" viewBox="0 0 24 24" className={`absolute ${language === 'ar' ? 'right-4 rtl-flip' : 'left-4'} top-1/2 -translate-y-1/2 text-muted`}>
                            <circle cx="11" cy="11" r="8" />
                            <path d="m21 21-4.35-4.35" />
                        </svg>
                        <input
                            type="text"
                            value={search}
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
                            <line x1="3" y1="6" x2="21" y2="6" />
                            <line x1="3" y1="12" x2="15" y2="12" />
                            <line x1="3" y1="18" x2="9" y2="18" />
                        </svg>
                        {t('shop.filters')} {activeFilterCount > 0 && `(${activeFilterCount})`}
                    </button>

                    {/* Sort */}
                    <select
                        value={sortBy}
                        onChange={(e) => setSortBy(e.target.value)}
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
                    {/* Desktop sidebar */}
                    <div className="hidden lg:block lg:w-[240px] shrink-0">
                        <FilterSidebar filters={filters} onChange={setFilters} />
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
                                            <line x1="18" y1="6" x2="6" y2="18" />
                                            <line x1="6" y1="6" x2="18" y2="18" />
                                        </svg>
                                    </button>
                                </div>
                                <FilterSidebar filters={filters} onChange={setFilters} />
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
