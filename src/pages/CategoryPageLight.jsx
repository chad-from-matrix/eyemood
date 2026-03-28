import { useState, useMemo, useEffect, useRef } from 'react';
import { useSearchParams } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { products } from '../data/products';
import ProductGrid from '../components/ProductGrid';
import { useLanguage } from '../context/LanguageContext';



function FilterAccordion({ title, count, defaultOpen = false, children }) {
    const [open, setOpen] = useState(defaultOpen);
    return (
        <div className="border-b border-gray-100 py-4 last:border-0 hover:border-gray-200 transition-colors">
            <button 
                onClick={() => setOpen(!open)}
                className="w-full flex items-center justify-between group outline-none py-2"
            >
                <div className="flex items-center gap-2">
                    <h3 className="font-serif text-[15px] font-semibold text-gray-900 group-hover:text-accent transition-colors">{title}</h3>
                    {count > 0 && (
                        <span className="bg-[#C8A00A] text-white text-[9px] w-4 h-4 rounded-full flex items-center justify-center font-sans font-extrabold">{count}</span>
                    )}
                </div>
                <motion.svg 
                    width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24"
                    animate={{ rotate: open ? 180 : 0 }}
                    className="text-gray-400 group-hover:text-gray-600 transition-colors"
                >
                    <path d="M19 9l-7 7-7-7" />
                </motion.svg>
            </button>
            <AnimatePresence>
                {open && (
                    <motion.div 
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: "auto", opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.35, ease: [0.33, 1, 0.68, 1] }}
                        className="overflow-hidden"
                    >
                        <div className="pt-2 pb-4">{children}</div>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
}

const ShapeIcon = ({ shape }) => {
    switch (shape) {
        case 'Round': return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.2"><circle cx="12" cy="12" r="7" /></svg>;
        case 'Rectangle': return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.2"><rect x="4" y="7" width="16" height="10" rx="3" /></svg>;
        case 'Square': return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.2"><rect x="5" y="5" width="14" height="14" rx="3" /></svg>;
        case 'Cat-Eye': return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.2"><path d="M22 6L18 8C18 10 16 12 12 12C8 12 6 10 6 8L2 6C2 10 5 17 12 17C19 17 22 10 22 6Z" /></svg>;
        case 'Aviator': return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.2"><path d="M4 11c0 4 3 6 6 6s5-2 5-6-2-5-5-5-6 1-6 5z" /><path d="M14 11c0 4 3 6 6 6s5-2 5-6-2-5-5-5-6 1-6 5z" /><path d="M9 7h6" /><path d="M10 5h4" /></svg>;
        case 'Oval': return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.2"><ellipse cx="12" cy="12" rx="9" ry="6" /></svg>;
        case 'Hexagonal': return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.2"><polygon points="12 4 19 8 19 16 12 20 5 16 5 8" /></svg>;
        case 'Shield': return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.2"><path d="M3 7V5h18v2c0 6-4 10-9 14-5-4-9-8-9-14z" /></svg>;
        case 'Wrap': return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.2"><path d="M2 12c0 3 4 5 10 5s10-2 10-5-4-5-10-5S2 9 2 12z" /></svg>;
        case 'Wayfarer': return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.2"><rect x="3" y="8" width="8" height="7" rx="2" /><rect x="13" y="8" width="8" height="7" rx="2" /><path d="M11 11h2" /></svg>;
        default: return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.2"><circle cx="12" cy="12" r="7" /></svg>;
    }
}

const ColorSwatch = ({ color }) => {
    const map = {
        'Black': '#1A1A1A', 'Brown': '#8B4513', 'Grey': '#808080', 'Green': '#2E8B57', 
        'Blue': '#4682B4', 'Mirror/Silver': '#C0C0C0', 'Gradient': 'linear-gradient(to bottom, #555, #eee)', 'Yellow': '#DAA520'
    };
    return <div className="w-6 h-6 rounded-full border border-gray-200 shadow-sm" style={{ background: map[color] || '#ccc' }} />;
}

const categoryConfigs = {
    eyeglasses: {
        productType: 'eyeglasses',
        heroImage: 'https://images.unsplash.com/photo-1574258495973-f010dfbb5371?w=1600&q=90',
        heroHeadlineKey: 'cat.eyeglasses_hero',
        heroSubKey: 'cat.eyeglasses_sub',
        titleKey: 'cat.eyeglasses_title',
        seoTitle: 'Eyeglasses — EYEMOOD',
        maxPrice: 2000,
        filterGroups: [
            { key: 'gender', type: 'pill', labelKey: 'filter.gender', isRadio: true, options: ['Men', 'Women', 'Kids', 'Unisex'] },
            { key: 'frameShape', type: 'icon', labelKey: 'filter.frame_shape', options: ['Round', 'Rectangle', 'Square', 'Cat-Eye', 'Aviator', 'Oval'] },
            { key: 'material', type: 'checkbox', labelKey: 'filter.frame_material', options: ['Acetate', 'Metal', 'Titanium', 'TR90', 'Stainless Steel'] },
            { key: 'price', type: 'slider', labelKey: 'filter.price_range' },
        ]
    },
    sunglasses: {
        productType: 'sunglasses',
        heroImage: 'https://images.unsplash.com/photo-1511499767150-a48a237f0083?w=1600&q=90',
        heroHeadlineKey: 'cat.sunglasses_hero',
        heroSubKey: 'cat.sunglasses_sub',
        titleKey: 'cat.sunglasses_title',
        seoTitle: 'Sunglasses — EYEMOOD',
        maxPrice: 2000,
        filterGroups: [
            { key: 'gender', type: 'pill', labelKey: 'filter.gender', isRadio: true, options: ['Men', 'Women', 'Kids', 'Unisex'] },
            { key: 'frameShape', type: 'icon', labelKey: 'filter.frame_shape', options: ['Aviator', 'Wayfarer', 'Round', 'Cat-Eye', 'Shield', 'Rectangle'] },
            { key: 'lensColor', type: 'color', labelKey: 'filter.lens_color', options: ['Black', 'Brown', 'Grey', 'Green', 'Blue', 'Mirror', 'Gradient'] },
            { key: 'price', type: 'slider', labelKey: 'filter.price_range' },
        ]
    },
    accessories: {
        productType: 'accessories',
        heroImage: 'https://images.unsplash.com/photo-1556306535-0f09a537f0a3?w=1600&q=90',
        heroHeadlineKey: 'cat.accessories_hero',
        heroSubKey: 'cat.accessories_sub',
        titleKey: 'cat.accessories_title',
        seoTitle: 'Accessories — EYEMOOD',
        maxPrice: 500,
        filterGroups: [
            { key: 'accessoryType', type: 'pill', labelKey: 'filter.accessories_type', options: ['Cases', 'Cleaning Kits', 'Chains and Cords', 'Repair Kits', 'Lens Cloths'] },
            { key: 'price', type: 'slider', labelKey: 'filter.price_range' },
        ]
    }
};

export default function CategoryPageLight({ category }) {
    const { t, language } = useLanguage();
    const [searchParams] = useSearchParams();
    const config = categoryConfigs[category];

    const getTranslationKey = (opt) => {
        const mapping = {
            'Men': 'filter.men', 'Women': 'filter.women', 'Kids': 'filter.kids', 'Unisex': 'filter.unisex',
            'Round': 'filter.round', 'Rectangle': 'filter.rectangle', 'Square': 'filter.square', 'Cat-Eye': 'filter.cat_eye',
            'Aviator': 'filter.aviator', 'Oval': 'filter.oval', 'Hexagonal': 'filter.hexagonal', 'Shield': 'filter.shield',
            'Wrap': 'filter.wrap', 'Wayfarer': 'filter.wayfarer',
            'Acetate': 'filter.acetate', 'Metal': 'filter.metal', 'Titanium': 'filter.titanium', 'TR90': 'filter.tr90',
            'Stainless Steel': 'filter.stainless', 'Wood': 'filter.wood',
            'Clear': 'filter.clear', 'Anti-Reflective': 'filter.anti_reflective', 'Blue Light Block': 'filter.blue_light',
            'Photochromic': 'filter.photochromic', 'Polarized': 'filter.polarized',
            'Narrow': 'filter.narrow', 'Medium': 'filter.medium', 'Wide': 'filter.wide',
            'Lightweight': 'filter.lightweight', 'Flexible': 'filter.flexible', 'UV400': 'filter.uv400',
            'Anti-Scratch': 'filter.anti_scratch', 'Water Resistant': 'filter.water_resistant',
            'Black': 'filter.color_black', 'Brown': 'filter.color_brown', 'Grey': 'filter.color_grey', 'Green': 'filter.color_green',
            'Blue': 'filter.color_blue', 'Mirror': 'filter.color_mirror', 'Gradient': 'filter.color_gradient', 'Yellow': 'filter.color_yellow',
            'UV400 Protection': 'filter.feature_uv', 'Mirror Coated': 'filter.feature_mirror', 'Anti-Glare': 'filter.feature_anti_glare',
            'Cases': 'filter.acc_cases', 'Cleaning Kits': 'filter.acc_cleaning', 'Chains and Cords': 'filter.acc_chains',
            'Repair Kits': 'filter.acc_repair', 'Lens Cloths': 'filter.acc_cloths', 'Sprays': 'filter.acc_sprays',
            'Leather': 'filter.mat_leather', 'Hard Shell': 'filter.mat_hard_shell', 'Soft Fabric': 'filter.mat_soft_fabric', 'Microfiber': 'filter.mat_microfiber',
            'Casual': 'filter.style_casual', 'Sport': 'filter.style_sport', 'Fashion': 'filter.style_fashion', 'Classic': 'filter.style_classic', 'Luxury': 'filter.style_luxury'
        };
        return mapping[opt] || opt;
    };

    const initialPriceRange = [0, config.maxPrice];

    const buildInitialFilters = () => {
        const f = { price: initialPriceRange };
        config.filterGroups.forEach(g => { if (g.key !== 'price') f[g.key] = []; });
        if (searchParams.get('category') === 'kids') {
            f.gender = ['Kids'];
        }
        return f;
    };

    const [filters, setFilters] = useState(buildInitialFilters);
    const [search, setSearch] = useState('');
    const [sortBy, setSortBy] = useState('popular');
    const [sidebarOpen, setSidebarOpen] = useState(false);

    // New strict state variables for Material and Price
    const [selectedMaterials, setSelectedMaterials] = useState([]);
    const [minVal, setMinVal] = useState(0);
    const [maxVal, setMaxVal] = useState(config.maxPrice);

    useEffect(() => {
        setFilters(buildInitialFilters());
        setSearch('');
        setSortBy('popular');
        setSidebarOpen(false);
        setSelectedMaterials([]);
        setMinVal(0);
        setMaxVal(config.maxPrice);
    }, [category, config.maxPrice]);

    useEffect(() => {
        document.title = config.seoTitle;
    }, [config.seoTitle]);

    const activeTags = useMemo(() => {
        const tags = [];
        Object.entries(filters).forEach(([k, v]) => {
            if (k === 'price') {
                if (v[0] > 0 || v[1] < config.maxPrice) {
                    tags.push({ group: 'price', value: v, display: `SAR ${v[0]} – ${v[1]}` });
                }
            } else if (Array.isArray(v) && v.length > 0) {
                v.forEach(val => tags.push({ group: k, value: val, display: t(getTranslationKey(val)) }));
            }
        });
        return tags;
    }, [filters, t, config.maxPrice]);

    const removeTag = (tag) => {
        if (tag.group === 'price') {
            setFilters(p => ({ ...p, price: initialPriceRange }));
        } else {
            setFilters(p => ({ ...p, [tag.group]: p[tag.group].filter(v => v !== tag.value) }));
        }
    };

    const clearAll = () => {
        setFilters(buildInitialFilters());
        setSelectedMaterials([]);
        setMinVal(0);
        setMaxVal(config.maxPrice);
    };

    const toggleFilter = (key, val, isRadio) => {
        setFilters(prev => {
            const arr = prev[key] || [];
            if (isRadio) {
                return { ...prev, [key]: arr.includes(val) ? [] : [val] };
            }
            return arr.includes(val)
                ? { ...prev, [key]: arr.filter(v => v !== val) }
                : { ...prev, [key]: [...arr, val] };
        });
    };

    const handlePriceChange = (newVal) => {
        setFilters(p => ({ ...p, price: newVal }));
    };

    const filteredProducts = useMemo(() => {
        let result = products.filter((p) => p.productType === config.productType);

        if (search.trim()) {
            const q = search.trim().toLowerCase();
            result = result.filter(p => p.name.toLowerCase().includes(q) || (p.description && p.description.toLowerCase().includes(q)));
        }

        config.filterGroups.forEach((group) => {
            if (group.key === 'price') return;
            const selected = filters[group.key] || [];
            if (selected.length > 0) {
                result = result.filter(p => {
                    const prodVal = p[group.key];
                    if (Array.isArray(prodVal)) {
                        return prodVal.some(v => selected.includes(v));
                    }
                    return selected.includes(prodVal);
                });
            }
        });

        if (selectedMaterials.length > 0) {
            result = result.filter(p => selectedMaterials.includes(p.material));
        }

        result = result.filter(p => p.price >= minVal && p.price <= maxVal);

        if (sortBy === 'price-asc') result.sort((a, b) => a.price - b.price);
        else if (sortBy === 'price-desc') result.sort((a, b) => b.price - a.price);
        else if (sortBy === 'name') result.sort((a, b) => a.name.localeCompare(b.name));
        else if (sortBy === 'newest') result.sort((a, b) => (a.isNew === b.isNew ? 0 : a.isNew ? -1 : 1));
        else result.sort((a, b) => (a.isBestseller === b.isBestseller ? 0 : a.isBestseller ? -1 : 1));

        return result;
    }, [filters, search, sortBy, config]);

    const activeFilterCount = activeTags.length;
    const countText = t('filter.showing_frames').replace('{count}', filteredProducts.length);

    const FilterContent = () => (
        <div className="w-full">
            <div className="flex items-center justify-between mb-8 pb-4 border-b border-gray-100">
                <h2 className="font-serif text-2xl font-bold text-black uppercase tracking-tight">{t('filter.filters')}</h2>
                <button onClick={clearAll} className="font-sans text-xs text-[#C8A00A] hover:text-black transition-colors font-bold tracking-widest uppercase underline underline-offset-4">
                    {t('filter.clear_all')}
                </button>
            </div>
            {config.filterGroups.map((group) => {
                const activeCount = group.key === 'price' ? 0 : 
                                    (group.key === 'material' ? selectedMaterials.length : 
                                    (filters[group.key]?.length || 0));

                return (
                    <FilterAccordion 
                        key={group.key} 
                        title={t(group.labelKey)} 
                        count={activeCount} 
                        defaultOpen={group.key === 'gender'}
                    >
                        {group.type === 'pill' && (
                            <div className="flex flex-wrap gap-2">
                                {group.options.map(opt => {
                                    const active = filters[group.key].includes(opt);
                                    return (
                                        <button 
                                            key={opt} 
                                            onClick={() => toggleFilter(group.key, opt, group.isRadio)}
                                            className={`px-4 py-2 text-xs font-bold tracking-wide rounded-full transition-all border ${active ? 'bg-[#C8A00A] text-white border-[#C8A00A] shadow-md shadow-[#C8A00A]/20' : 'bg-white text-gray-700 border-gray-200 hover:border-[#C8A00A]'}`}
                                        >
                                            {t(getTranslationKey(opt))}
                                        </button>
                                    );
                                })}
                            </div>
                        )}
                        {group.type === 'icon' && (
                            <div className="grid grid-cols-3 gap-3">
                                {group.options.map(opt => {
                                    const active = filters[group.key].includes(opt);
                                    return (
                                        <button 
                                            key={opt}
                                            onClick={() => toggleFilter(group.key, opt, false)}
                                            className={`flex flex-col items-center justify-center p-3 rounded-xl border transition-all ${active ? 'border-[#C8A00A] bg-yellow-50/50 shadow-sm' : 'border-gray-200 bg-white hover:border-[#C8A00A]/50 hover:bg-gray-50'}`}
                                        >
                                            <div className={`mb-1.5 transition-colors ${active ? 'text-[#C8A00A]' : 'text-gray-400'}`}><ShapeIcon shape={opt} /></div>
                                            <span className="text-[10px] text-gray-700 font-bold text-center leading-none">{t(getTranslationKey(opt))}</span>
                                        </button>
                                    );
                                })}
                            </div>
                        )}
                        {group.type === 'color' && (
                            <div className="flex flex-wrap gap-4 px-1">
                                {group.options.map(opt => {
                                    const active = filters[group.key].includes(opt);
                                    return (
                                        <button 
                                            key={opt}
                                            onClick={() => toggleFilter(group.key, opt, false)}
                                            className="flex flex-col items-center gap-1.5 group"
                                        >
                                            <div className={`p-0.5 rounded-full border-2 transition-all ${active ? 'border-[#C8A00A] shadow-[0_0_0_2px_#C8A00A] scale-110' : 'border-transparent group-hover:border-gray-300'}`}>
                                                <ColorSwatch color={opt} />
                                            </div>
                                            <span className="text-[9px] font-bold text-gray-500 text-center uppercase tracking-tighter">{t(getTranslationKey(opt))}</span>
                                        </button>
                                    );
                                })}
                            </div>
                        )}
                        {group.key === 'material' && (
                            <div className="space-y-1">
                                {group.options.map(opt => {
                                    const active = selectedMaterials.includes(opt);
                                    return (
                                        <div 
                                            key={opt} 
                                            onClick={() => {
                                                if (active) {
                                                    setSelectedMaterials(prev => prev.filter(m => m !== opt));
                                                } else {
                                                    setSelectedMaterials(prev => [...prev, opt]);
                                                }
                                            }}
                                            className="w-full h-[44px] cursor-pointer flex items-center gap-[12px] group"
                                        >
                                            <div style={{
                                                width: '20px', height: '20px', borderRadius: '4px',
                                                backgroundColor: active ? '#B8922A' : '#ffffff',
                                                border: active ? 'none' : '2px solid #CCCCCC',
                                                display: 'flex', alignItems: 'center', justifyContent: 'center'
                                            }}>
                                                {active && <span style={{ color: 'white', fontSize: '14px', lineHeight: '1' }}>✓</span>}
                                            </div>
                                            <span className="text-gray-700 text-sm font-semibold group-hover:text-black transition-colors">{t(getTranslationKey(opt))}</span>
                                        </div>
                                    );
                                })}
                            </div>
                        )}
                        {group.type === 'slider' && (
                            <div className="px-2 mt-4 pb-4">
                                <div className="text-[#B8922A] font-bold text-sm mb-6 text-center">
                                    SAR {minVal} — SAR {maxVal}
                                </div>
                                <div style={{ position: 'relative', height: '40px', width: '100%' }}>
                                    <div style={{ position: 'absolute', height: '4px', width: '100%', top: '50%', transform: 'translateY(-50%)', backgroundColor: '#E0E0E0', borderRadius: '2px' }} />
                                    <div style={{ 
                                        position: 'absolute', height: '4px', top: '50%', transform: 'translateY(-50%)', backgroundColor: '#B8922A', borderRadius: '2px',
                                        left: `${(minVal / config.maxPrice) * 100}%`,
                                        width: `${((maxVal - minVal) / config.maxPrice) * 100}%`
                                    }} />
                                    <input 
                                        type="range" min={0} max={config.maxPrice} value={minVal}
                                        onChange={(e) => {
                                            let v = Number(e.target.value);
                                            if (v > maxVal - 50) v = maxVal - 50;
                                            setMinVal(v);
                                        }}
                                        style={{ position: 'absolute', width: '100%', height: '100%', top: 0, left: 0, appearance: 'none', background: 'transparent', pointerEvents: 'auto', zIndex: 3 }}
                                        className="range-custom"
                                    />
                                    <input 
                                        type="range" min={0} max={config.maxPrice} value={maxVal}
                                        onChange={(e) => {
                                            let v = Number(e.target.value);
                                            if (v < minVal + 50) v = minVal + 50;
                                            setMaxVal(v);
                                        }}
                                        style={{ position: 'absolute', width: '100%', height: '100%', top: 0, left: 0, appearance: 'none', background: 'transparent', pointerEvents: 'auto', zIndex: 4 }}
                                        className="range-custom"
                                    />
                                </div>
                                <div className="flex items-center justify-between gap-4 mt-6">
                                    <div className="flex-1 flex flex-col gap-1 items-center">
                                        <input 
                                            type="number" 
                                            style={{ width: '80px', border: '1px solid #E0E0E0', borderRadius: '6px', padding: '6px', textAlign: 'center' }}
                                            value={minVal}
                                            onChange={(e) => {
                                                let v = Number(e.target.value);
                                                setMinVal(v);
                                            }}
                                            onBlur={(e) => {
                                                let v = Number(e.target.value);
                                                if (v > maxVal - 50) v = maxVal - 50;
                                                if (v < 0) v = 0;
                                                setMinVal(v);
                                            }}
                                            onKeyDown={(e) => { if(e.key === 'Enter') e.target.blur(); }}
                                        />
                                    </div>
                                    <div className="flex-1 flex flex-col gap-1 items-center">
                                        <input 
                                            type="number" 
                                            style={{ width: '80px', border: '1px solid #E0E0E0', borderRadius: '6px', padding: '6px', textAlign: 'center' }}
                                            value={maxVal}
                                            onChange={(e) => {
                                                let v = Number(e.target.value);
                                                setMaxVal(v);
                                            }}
                                            onBlur={(e) => {
                                                let v = Number(e.target.value);
                                                if (v < minVal + 50) v = minVal + 50;
                                                if (v > config.maxPrice) v = config.maxPrice;
                                                setMaxVal(v);
                                            }}
                                            onKeyDown={(e) => { if(e.key === 'Enter') e.target.blur(); }}
                                        />
                                    </div>
                                </div>
                            </div>
                        )}
                    </FilterAccordion>
                );
            })}
        </div>
    );

    return (
        <main className="min-h-screen bg-white text-black font-sans">
            {/* Image Hero Banner */}
            <div className="relative w-full h-[130px] md:h-[160px] lg:h-[200px] max-h-[200px] overflow-hidden">
                <img 
                    src={config.heroImage} 
                    alt={t(config.titleKey)} 
                    className="w-full h-full object-cover object-center"
                />
                <div className="absolute inset-0 bg-black/40 flex flex-col items-center justify-center text-center px-4 md:px-6">
                    <motion.h1 
                        initial={{ opacity: 0, y: 30 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="font-serif text-[16px] lg:text-[22px] text-white mb-1 drop-shadow-xl font-bold"
                    >
                        {t(config.heroHeadlineKey)}
                    </motion.h1>
                    <motion.p 
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.2 }}
                        className="font-sans hidden md:block md:text-[13px] text-white/95 max-w-2xl drop-shadow-lg font-medium leading-relaxed"
                    >
                        {t(config.heroSubKey)}
                    </motion.p>
                </div>
            </div>

            <div className="max-w-[1440px] mx-auto px-4 md:px-10 py-8">
                {/* Result count & sorting */}
                <div className="flex flex-col lg:flex-row items-center justify-between gap-6 mb-10 pb-6 border-b border-gray-100">
                    <div className="flex items-center gap-6 w-full lg:w-auto overflow-x-auto pb-2 lg:pb-0 scrollbar-hide">
                        <p className="text-gray-900 font-serif text-lg font-bold shrink-0">{countText}</p>
                        
                        <div className="hidden lg:flex items-center gap-2">
                            {activeTags.length > 0 && (
                                <>
                                    <div className="w-[1px] h-6 bg-gray-200" />
                                    <div className="flex flex-wrap items-center gap-2">
                                        <AnimatePresence>
                                            {activeTags.map((tag, idx) => (
                                                <motion.div 
                                                    key={`${tag.group}-${idx}`}
                                                    initial={{ scale: 0.8, opacity: 0 }}
                                                    animate={{ scale: 1, opacity: 1 }}
                                                    exit={{ scale: 0.8, opacity: 0 }}
                                                    className="flex items-center gap-1.5 bg-gray-50 border border-gray-200 rounded-full pl-3 pr-2 py-1.5"
                                                >
                                                    <span className="text-[11px] font-bold text-gray-800 tracking-tight">{tag.display}</span>
                                                    <button onClick={() => removeTag(tag)} className="w-5 h-5 rounded-full hover:bg-gray-200 flex items-center justify-center text-gray-500 hover:text-black transition-colors">
                                                        <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3"><path d="M6 18L18 6M6 6l12 12" /></svg>
                                                    </button>
                                                </motion.div>
                                            ))}
                                        </AnimatePresence>
                                        <button onClick={clearAll} className="text-[11px] font-bold text-[#C8A00A] uppercase tracking-widest ml-1 hover:text-black transition-colors underline underline-offset-4">
                                            {t('filter.clear_all')}
                                        </button>
                                    </div>
                                </>
                            )}
                        </div>
                    </div>

                    <div className="flex items-center gap-4 w-full lg:w-auto">
                        <button
                            onClick={() => setSidebarOpen(true)}
                            className="lg:hidden flex-1 flex items-center justify-center gap-2 bg-black text-white px-6 py-4 rounded-xl font-bold text-xs tracking-widest uppercase hover:bg-gray-900 transition-colors shadow-lg shadow-black/10"
                        >
                            <svg width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24">
                                <line x1="4" y1="7" x2="20" y2="7" /><line x1="7" y1="12" x2="17" y2="12" /><line x1="10" y1="17" x2="14" y2="17" />
                            </svg>
                            {t('filter.filters')} {activeFilterCount > 0 && `(${activeFilterCount})`}
                        </button>

                        <div className="relative flex-1 lg:flex-none min-w-[180px]">
                            <select
                                value={sortBy} onChange={(e) => setSortBy(e.target.value)}
                                className="w-full bg-gray-50 border-none text-gray-900 text-xs font-bold tracking-widest uppercase px-5 py-4 rounded-xl outline-none focus:ring-2 focus:ring-[#C8A00A]/20 transition-all cursor-pointer appearance-none"
                            >
                                <option value="popular">{t('filter.most_popular')}</option>
                                <option value="newest">{t('filter.newest_first')}</option>
                                <option value="price-asc">{t('shop.sort_price_asc')}</option>
                                <option value="price-desc">{t('shop.sort_price_desc')}</option>
                                <option value="name">{t('shop.sort_name')}</option>
                            </select>
                            <div className={`absolute pointer-events-none top-1/2 -translate-y-1/2 ${language === 'ar' ? 'left-4' : 'right-4'} text-gray-400`}>
                                <svg width="12" height="12" fill="none" stroke="currentColor" strokeWidth="3" viewBox="0 0 24 24"><path d="M19 9l-7 7-7-7" /></svg>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Mobile Tags Row */}
                {activeTags.length > 0 && (
                    <div className="lg:hidden flex overflow-x-auto gap-2 mb-8 pb-2 scrollbar-hide">
                        {activeTags.map((tag, idx) => (
                            <div key={`${tag.group}-${idx}`} className="flex items-center gap-1.5 bg-gray-50 border border-gray-200 rounded-lg px-3 py-2 shrink-0">
                                <span className="text-[11px] font-bold text-gray-800">{tag.display}</span>
                                <button onClick={() => removeTag(tag)} className="text-gray-400 hover:text-black">
                                    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3"><path d="M6 18L18 6M6 6l12 12" /></svg>
                                </button>
                            </div>
                        ))}
                    </div>
                )}

                <div className="flex gap-16 items-start">
                    {/* Desktop Sidebar */}
                    <aside className={`hidden lg:block w-[300px] shrink-0 sticky top-[80px] self-start ${language === 'ar' ? 'order-last' : 'order-first'}`}>
                        <FilterContent />
                    </aside>

                    {/* Mobile Drawer */}
                    <AnimatePresence>
                        {sidebarOpen && (
                            <motion.div 
                                initial={{ opacity: 0 }}
                                animate={{ opacity: 1 }}
                                exit={{ opacity: 0 }}
                                className="fixed inset-0 z-[200] bg-black/60 backdrop-blur-md"
                                onClick={() => setSidebarOpen(false)}
                            >
                                <motion.div 
                                    initial={{ x: language === 'ar' ? "100%" : "-100%" }}
                                    animate={{ x: 0 }}
                                    exit={{ x: language === 'ar' ? "100%" : "-100%" }}
                                    transition={{ type: "spring", damping: 25, stiffness: 200 }}
                                    className={`fixed top-0 bottom-0 w-[85%] max-w-[400px] z-[201] bg-white shadow-2xl flex flex-col ${language === 'ar' ? 'right-0' : 'left-0'}`}
                                    onClick={e => e.stopPropagation()}
                                >
                                    <div className="p-6 flex items-center justify-between border-b border-gray-100">
                                        <h2 className="font-serif text-xl font-bold uppercase tracking-tight">{t('filter.filters')}</h2>
                                        <button onClick={() => setSidebarOpen(false)} className="w-10 h-10 rounded-full bg-gray-50 flex items-center justify-center text-black">
                                            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M6 18L18 6M6 6l12 12" /></svg>
                                        </button>
                                    </div>
                                    <div className="flex-1 p-6 overflow-y-auto">
                                        <FilterContent />
                                    </div>
                                    <div className="p-6 border-t border-gray-100 bg-white grid grid-cols-2 gap-4">
                                        <button onClick={clearAll} className="px-4 py-4 rounded-xl border-2 border-gray-100 text-gray-900 font-bold text-xs tracking-widest uppercase hover:bg-gray-50 transition-colors">
                                            {t('filter.clear_all')}
                                        </button>
                                        <button onClick={() => setSidebarOpen(false)} className="px-4 py-4 rounded-xl bg-black text-white font-bold text-xs tracking-widest uppercase shadow-xl shadow-black/20">
                                            {t('filter.apply_filters')}
                                        </button>
                                    </div>
                                </motion.div>
                            </motion.div>
                        )}
                    </AnimatePresence>

                    {/* Product Grid */}
                    <div className="flex-1 min-w-0">
                        {filteredProducts.length > 0 ? (
                            <motion.div
                                initial={{ opacity: 0 }}
                                animate={{ opacity: 1 }}
                                transition={{ duration: 0.5 }}
                            >
                                <ProductGrid products={filteredProducts} />
                            </motion.div>
                        ) : (
                            <motion.div 
                                initial={{ opacity: 0, scale: 0.95 }}
                                animate={{ opacity: 1, scale: 1 }}
                                className="text-center py-32 bg-gray-50 rounded-3xl border-2 border-dashed border-gray-200"
                            >
                                <div className="w-20 h-20 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-6">
                                    <svg width="40" height="40" fill="none" stroke="currentColor" strokeWidth="1.5" viewBox="0 0 24 24" className="text-gray-400">
                                        <circle cx="11" cy="11" r="8" /><path d="M21 21l-4.35-4.35" />
                                    </svg>
                                </div>
                                <h3 className="font-serif text-2xl font-bold text-black mb-3 px-6">{t('filter.no_frames_match')}</h3>
                                <button onClick={clearAll} className="px-8 py-4 bg-black text-white rounded-xl text-xs font-bold tracking-widest uppercase shadow-xl shadow-black/10 hover:scale-105 transition-transform active:scale-95">
                                    {t('filter.clear_all')}
                                </button>
                            </motion.div>
                        )}
                    </div>
                </div>
            </div>
        </main>
    );
}
