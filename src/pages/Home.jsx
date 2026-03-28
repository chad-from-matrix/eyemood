import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import HeroSection from '../components/HeroSection';
import ProductCard from '../components/ProductCard';
import { products } from '../data/products';
import { useLanguage } from '../context/LanguageContext';
import { useTheme } from '../context/ThemeContext';

// Import New Banner Assets
import heroSummer from '../assets/banners/hero_summer.png';
import heroEyeglasses from '../assets/banners/hero_eyeglasses.png';
import heroKids from '../assets/banners/hero_kids.png';
import catEyeglasses from '../assets/banners/cat_eyeglasses.png';
import catSunglasses from '../assets/banners/cat_sunglasses.png';
import catAccessories from '../assets/banners/cat_accessories.png';
import catKids from '../assets/banners/cat_kids.png';
import promoMen from '../assets/banners/promo_men.png';
import promoKids from '../assets/banners/promo_kids.png';
import featuredDesert from '../assets/banners/featured_desert.png';

function useRevealOnScroll() {
    const ref = useRef(null);
    useEffect(() => {
        const el = ref.current;
        if (!el) return;
        const observer = new IntersectionObserver(
            ([entry]) => {
                if (entry.isIntersecting) {
                    el.querySelectorAll('.reveal').forEach((r, i) => {
                        setTimeout(() => r.classList.add('visible'), i * 120);
                    });
                    observer.unobserve(el);
                }
            },
            { threshold: 0.1 }
        );
        observer.observe(el);
        return () => observer.disconnect();
    }, []);
    return ref;
}

const categoryCards = [
    {
        key: 'eyeglasses',
        path: '/eyeglasses',
        titleKey: 'cat.eyeglasses_title',
        descKey: 'cat.eyeglasses_card_desc',
        image: 'https://images.unsplash.com/photo-1574258495973-f010dfbb5371?w=800&q=80',
    },
    {
        key: 'sunglasses',
        path: '/sunglasses',
        titleKey: 'cat.sunglasses_title',
        descKey: 'cat.sunglasses_card_desc',
        image: 'https://images.unsplash.com/photo-1511499767150-a48a237f0083?w=800&q=80',
    },
    {
        key: 'accessories',
        path: '/accessories',
        titleKey: 'cat.accessories_title',
        descKey: 'cat.accessories_card_desc',
        image: 'https://images.unsplash.com/photo-1556306535-0f09a537f0a3?w=800&q=80',
    },
];

// Lenskart-Style Top Categories for Light Mode
const lenskartCategories = [
    { key: 'eyeglasses', labelKey: 'nav.eyeglasses', path: '/eyeglasses', image: 'https://images.unsplash.com/photo-1574258495973-f010dfbb5371?w=300&q=80' },
    { key: 'sunglasses', labelKey: 'nav.sunglasses', path: '/sunglasses', image: 'https://images.unsplash.com/photo-1511499767150-a48a237f0083?w=300&q=80' },
    { key: 'kids', labelKey: 'cat.kids_glasses', path: '/eyeglasses?category=kids', image: 'https://images.unsplash.com/photo-1508296695146-257a814070b4?w=300&q=80' },
    { key: 'accessories', labelKey: 'nav.accessories', path: '/accessories', image: 'https://images.unsplash.com/photo-1556306535-0f09a537f0a3?w=300&q=80' },
    { key: 'new', labelKey: 'section.new_arrivals', path: '/eyeglasses?filter=new', image: 'https://images.unsplash.com/photo-1529271230144-e8c648ef570d?w=300&q=80', badge: 'cat.badge_new', badgeClass: 'bg-[#C8A00A] text-white px-3 py-1.5' },
    { key: 'sale', labelKey: 'cat.sale', path: '/eyeglasses?filter=sale', image: 'https://images.unsplash.com/photo-1572635196237-14b3f281503f?w=300&q=80', badge: 'cat.badge_sale', badgeClass: 'bg-[#C8A00A] text-white font-bold px-3 py-1.5' },
];

// Light Mode Specific Category Cards
const lightCategoryCards = [
    { key: 'eyeglasses', path: '/eyeglasses', titleKey: 'nav.eyeglasses', image: catEyeglasses, fallback: '#F2EFE9' },
    { key: 'sunglasses', path: '/sunglasses', titleKey: 'nav.sunglasses', image: catSunglasses, fallback: '#F2EFE9' },
    { key: 'accessories', path: '/accessories', titleKey: 'nav.accessories', image: catAccessories, fallback: '#F2EFE9' },
    { key: 'kids', path: '/eyeglasses?category=kids', titleKey: 'home.shop_kids', image: catKids, fallback: '#F2EFE9' },
];

function CountdownTimer({ targetDate }) {
    const [timeLeft, setTimeLeft] = useState({});

    useEffect(() => {
        const calculateTimeLeft = () => {
            const difference = +new Date(targetDate) - +new Date();
            let timeLeft = {};
            if (difference > 0) {
                timeLeft = {
                    days: Math.floor(difference / (1000 * 60 * 60 * 24)),
                    hours: Math.floor((difference / (1000 * 60 * 60)) % 24),
                    minutes: Math.floor((difference / 1000 / 60) % 60),
                    seconds: Math.floor((difference / 1000) % 60),
                };
            }
            return timeLeft;
        };

        const timer = setInterval(() => setTimeLeft(calculateTimeLeft()), 1000);
        return () => clearInterval(timer);
    }, [targetDate]);

    return (
        <div className="flex gap-2 md:gap-3 justify-center m-0">
            {Object.entries(timeLeft).map(([unit, value]) => (
                <div key={unit} className="flex flex-col items-center gap-1">
                    <div className="w-[32px] h-[32px] md:w-[40px] md:h-[40px] bg-black/10 rounded-md flex items-center justify-center font-serif text-[14px] md:text-[18px] text-white leading-none">
                        {value !== undefined ? String(value).padStart(2, '0') : '00'}
                    </div>
                    <div className="font-mono text-[9px] uppercase tracking-widest text-white/90 leading-none">{unit}</div>
                </div>
            ))}
        </div>
    );
}

export default function Home() {
    const { t, language } = useLanguage();
    const { theme } = useTheme();

    // SEO
    useEffect(() => {
        document.title = 'EYEMOOD — See with Intention';
    }, []);

    const philosophyItems = [
        {
            icon: (
                <svg width="28" height="28" fill="none" stroke="currentColor" strokeWidth="1.2" viewBox="0 0 24 24">
                    <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2z" />
                    <path d="M12 6v6l4 2" />
                </svg>
            ),
            title: t('home.premium_quality'),
            desc: t('home.premium_quality_desc'),
        },
        {
            icon: (
                <svg width="28" height="28" fill="none" stroke="currentColor" strokeWidth="1.2" viewBox="0 0 24 24">
                    <circle cx="12" cy="12" r="3" />
                    <path d="M12 1v4M12 19v4M4.22 4.22l2.83 2.83M16.95 16.95l2.83 2.83M1 12h4M19 12h4M4.22 19.78l2.83-2.83M16.95 7.05l2.83-2.83" />
                </svg>
            ),
            title: t('home.uv_protection'),
            desc: t('home.uv_protection_desc'),
        },
        {
            icon: (
                <svg width="28" height="28" fill="none" stroke="currentColor" strokeWidth="1.2" viewBox="0 0 24 24">
                    <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
                </svg>
            ),
            title: t('home.free_delivery'),
            desc: t('home.free_delivery_desc'),
        },
        {
            icon: (
                <svg width="28" height="28" fill="none" stroke="currentColor" strokeWidth="1.2" viewBox="0 0 24 24">
                    <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
                </svg>
            ),
            title: t('home.easy_returns'),
            desc: t('home.easy_returns_desc'),
        },
    ];

    const newArrivals = products.filter((p) => p.isNew).slice(0, 8);
    const bestsellers = products.filter((p) => p.isBestseller).slice(0, 6);

    const philosophyRef = useRevealOnScroll();
    const arrivalsRef = useRevealOnScroll();
    const bestsellersRef = useRevealOnScroll();
    const categoriesRef = useRevealOnScroll();
    const emailRef = useRevealOnScroll();

    // Light Mode Sections
    const [currentAnnounce, setCurrentAnnounce] = useState(0);
    const announcements = [t('home.announcement1'), t('home.announcement2'), t('home.announcement3')];

    useEffect(() => {
        if (theme === 'light') {
            const interval = setInterval(() => setCurrentAnnounce((p) => (p + 1) % 3), 3000);
            return () => clearInterval(interval);
        }
    }, [theme]);

    const [heroSlide, setHeroSlide] = useState(0);
    const heroSlides = [
        {
            image: heroSummer,
            fallback: 'linear-gradient(to right, #1A1814, #3D3020)',
            label: t('home.new_collection_label'),
            headline: t('home.sun_style_confidence'),
            sub: t('home.summer_eyewear_desc'),
            cta: t('home.shop_sunglasses'),
            link: '/sunglasses',
            color: 'gold'
        },
        {
            image: heroEyeglasses,
            fallback: 'linear-gradient(to right, #0C0C0B, #2A2520)',
            label: t('home.limited_offer_label'),
            headline: t('home.bogo_headline'),
            sub: t('home.bogo_subtext'),
            cta: t('home.shop_eyeglasses'),
            link: '/eyeglasses',
            color: 'dark'
        },
        {
            image: heroKids,
            fallback: 'linear-gradient(to right, #1A2A3A, #0C1A2A)',
            label: t('home.kids_collection_label'),
            headline: t('home.kids_collection_headline'),
            sub: t('home.kids_collection_subtext'),
            cta: t('home.shop_kids'),
            link: '/eyeglasses?category=kids',
            color: 'gold'
        }
    ];

    const [lastInteraction, setLastInteraction] = useState(0);

    const handleInteraction = () => setLastInteraction(Date.now());

    const nextSlide = () => {
        setHeroSlide((p) => (p + 1) % heroSlides.length);
        handleInteraction();
    };

    const prevSlide = () => {
        setHeroSlide((p) => (p === 0 ? heroSlides.length - 1 : p - 1));
        handleInteraction();
    };

    const [touchStart, setTouchStart] = useState(null);
    const [touchEnd, setTouchEnd] = useState(null);

    const onTouchStart = (e) => {
        setTouchEnd(null);
        setTouchStart(e.targetTouches[0].clientX);
    };

    const onTouchMove = (e) => setTouchEnd(e.targetTouches[0].clientX);

    const onTouchEnd = () => {
        if (!touchStart || !touchEnd) return;
        const distance = touchStart - touchEnd;
        if (distance > 50) {
            nextSlide();
        } else if (distance < -50) {
            prevSlide();
        }
    };

    useEffect(() => {
        if (theme === 'light') {
            const interval = setInterval(() => setHeroSlide((p) => (p + 1) % heroSlides.length), 5000);
            return () => clearInterval(interval);
        }
    }, [theme, lastInteraction]);

    if (theme === 'light') {
        return (
            <main className="bg-white text-black min-h-screen">
                {/* Section 2: Main Hero Banner (Slider) */}
                <section 
                    className="relative w-full h-[200px] md:h-[280px] lg:h-[360px] xl:h-[400px] 2xl:h-[440px] max-h-[440px] overflow-hidden group bg-gray-100"
                    onTouchStart={onTouchStart}
                    onTouchMove={onTouchMove}
                    onTouchEnd={onTouchEnd}
                >
                    {heroSlides.map((slide, i) => (
                        <div
                            key={i}
                            className={`absolute inset-0 transition-opacity duration-700 ease-in-out flex ${heroSlide === i ? 'opacity-100 z-10' : 'opacity-0 z-0'}`}
                            style={{ background: slide.fallback }}
                        >
                            <img src={slide.image} alt="Hero Banner" className="absolute inset-0 w-full h-full object-cover object-center" onError={(e) => e.target.style.display = 'none'} />
                            <div className="absolute inset-0 bg-gradient-to-r from-black/60 via-black/20 to-transparent" />
                            <div className={`absolute inset-0 flex flex-col justify-center px-6 md:px-12 lg:px-24 max-w-3xl ${language === 'ar' ? 'items-end text-right ml-auto' : 'items-start text-left'}`}>
                                <p className="font-mono text-[10px] md:text-xs tracking-widest text-white/80 mb-2 uppercase">{slide.label}</p>
                                <h1 className="font-serif text-[20px] lg:text-[32px] text-white mb-2 md:mb-1 leading-tight">{slide.headline}</h1>
                                <p className="font-sans text-[10px] md:text-sm text-white/90 mb-3 md:mb-4 hidden sm:block max-w-[250px] md:max-w-none">{slide.sub}</p>
                                <Link
                                    to={slide.link}
                                    className={`px-4 lg:px-[24px] py-2 lg:py-[10px] max-w-max font-mono text-[9px] md:text-[10px] tracking-widest uppercase transition-all duration-300 ${slide.color === 'gold' ? 'bg-accent text-white hover:bg-accent-dark' : 'bg-black text-white hover:bg-gray-900'}`}
                                >
                                    {slide.cta}
                                </Link>
                            </div>
                        </div>
                    ))}
                    
                    {/* Desktop Arrows - Left & Right Edges */}
                    <button 
                        onClick={prevSlide}
                        className={`hidden md:flex absolute top-1/2 -translate-y-1/2 w-10 h-10 rounded-full items-center justify-center bg-black/20 text-white hover:bg-black/60 backdrop-blur-sm transition-colors z-20 ${language === 'ar' ? 'right-2 lg:right-4 rotate-180' : 'left-2 lg:left-4'}`}
                        aria-label="Previous banner"
                    >
                        <svg width="24" height="24" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path d="M15 19l-7-7 7-7" /></svg>
                    </button>
                    <button 
                        onClick={nextSlide}
                        className={`hidden md:flex absolute top-1/2 -translate-y-1/2 w-10 h-10 rounded-full items-center justify-center bg-black/20 text-white hover:bg-black/60 backdrop-blur-sm transition-colors z-20 ${language === 'ar' ? 'left-2 lg:left-4 rotate-180' : 'right-2 lg:right-4'}`}
                        aria-label="Next banner"
                    >
                        <svg width="24" height="24" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path d="M9 5l7 7-7 7" /></svg>
                    </button>

                    {/* Dots - Bottom Center */}
                    <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex gap-2 z-20">
                        {heroSlides.map((_, i) => (
                            <button
                                key={i}
                                onClick={() => {
                                    setHeroSlide(i);
                                    handleInteraction();
                                }}
                                className={`w-2 h-2 rounded-full transition-all ${heroSlide === i ? 'bg-white w-6' : 'bg-white/40 cursor-pointer hover:bg-white/80'}`}
                                aria-label={`Go to slide ${i + 1}`}
                            />
                        ))}
                    </div>
                </section>

                {/* Section 3 & 4: Top Categories Row (Lenskart Style) */}
                <section className="pt-8 md:pt-16 pb-6 md:pb-8 bg-white overflow-hidden">
                    <div className="max-w-[1440px] mx-auto px-4 md:px-10">
                        <h2 className={`font-sans text-[28px] font-bold text-[#1A1814] mb-6 md:mb-8 ${language === 'ar' ? 'text-right' : 'text-left'}`}>
                            {t('section.top_categories')}
                        </h2>
                        {/* Mobile: Flex scroll | Tablet: Grid 4 cols | Desktop: Grid 6 cols */}
                        <div className="flex md:grid md:grid-cols-4 lg:grid-cols-6 gap-3 md:gap-5 overflow-x-auto scrollbar-hide pb-6 rtl-flip-row" dir={language === 'ar' ? 'rtl' : 'ltr'}>
                            {lenskartCategories.map((cat) => (
                                <Link
                                    key={cat.key}
                                    to={cat.path}
                                    className="flex-shrink-0 w-[116px] h-[130px] md:w-auto md:h-[200px] rounded-[12px] md:rounded-[16px] bg-[#F5F5F5] flex flex-col justify-between items-center group transition-all duration-200 ease-in-out hover:bg-[#F0EDE6] hover:-translate-y-[2px] hover:shadow-[0_4px_16px_rgba(0,0,0,0.10)] relative overflow-hidden"
                                >
                                    {cat.badge && (
                                        <div className={`absolute top-0 right-0 md:rounded-bl-[16px] text-[8px] md:text-[10px] font-mono tracking-wider z-10 ${cat.badgeClass}`}>
                                            {t(cat.badge)}
                                        </div>
                                    )}
                                    <div className="flex-1 w-full flex items-center justify-center pt-3 md:pt-4">
                                        <img 
                                            src={cat.image} 
                                            alt={t(cat.labelKey)} 
                                            className="w-[70px] h-[70px] md:w-[140px] md:h-[140px] object-contain group-hover:scale-105 transition-transform duration-300"
                                            onError={(e) => e.target.style.display = 'none'}
                                        />
                                    </div>
                                    <div className="pb-2 md:pb-3 w-full text-center">
                                        <span className="font-sans text-[11px] md:text-[14px] font-medium text-[#1A1814]">
                                            {t(cat.labelKey)}
                                        </span>
                                    </div>
                                </Link>
                            ))}
                        </div>
                    </div>
                </section>

                {/* Section 5: New Arrivals Section */}
                <section ref={arrivalsRef} className="pt-5 md:pt-8 pb-8 md:pb-16">
                    <div className="max-w-[1440px] mx-auto px-4 md:px-10">
                        <div className="text-center mb-10 md:mb-16 reveal">
                            <h2 className="font-serif text-3xl md:text-5xl text-black mb-2">{t('section.new_arrivals')}</h2>
                            <p className="font-sans text-muted">{t('home.new_arrivals_sub')}</p>
                            <div className="w-16 h-1 bg-accent mx-auto mt-4" />
                        </div>
                        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 md:gap-8">
                            {newArrivals.map((product, i) => (
                                <div key={product.id} className="reveal" style={{ transitionDelay: `${i * 100}ms` }}>
                                    <ProductCard product={product} />
                                </div>
                            ))}
                        </div>
                    </div>
                </section>

                {/* Section 6: Summer Sale Banner (Full Width) */}
                <section className="h-[200px] md:h-[240px] lg:h-[280px] max-h-[280px] w-full bg-gradient-to-r from-[#C8A00A] to-[#E8B84B] text-white relative flex justify-center overflow-hidden">
                    <div className="relative z-10 flex flex-col items-center justify-center w-full h-full text-center overflow-hidden px-[24px] py-[16px] gap-[8px]">
                        <h2 className="font-serif text-[20px] lg:text-[28px] leading-none m-0">{t('home.summer_sale_title')}</h2>
                        <p className="font-mono text-[16px] lg:text-[20px] tracking-[0.2em] leading-none m-0">{t('home.up_to_40_off')}</p>
                        <p className="font-sans text-[12px] text-white/90 leading-none hidden md:block m-0">{t('home.sale_limited_time')}</p>
                        <Link
                            to="/eyeglasses"
                            className="inline-flex mt-1 items-center justify-center px-[20px] py-[8px] text-[13px] bg-black text-white font-mono tracking-widest uppercase hover:bg-gray-900 transition-all rounded-full m-0"
                        >
                            {t('home.shop_the_sale')}
                        </Link>
                        <div className="mt-1">
                            <CountdownTimer targetDate={new Date(Date.now() + 30 * 24 * 60 * 60 * 1000)} />
                        </div>
                    </div>
                    {/* Decorative circles */}
                    <div className="absolute top-0 right-0 w-64 h-64 bg-white/10 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2" />
                    <div className="absolute bottom-0 left-0 w-96 h-96 bg-black/10 rounded-full blur-3xl translate-y-1/2 -translate-x-1/2" />
                </section>

                {/* Section 7: Bestsellers Grid */}
                <section ref={bestsellersRef} className="pt-8 md:pt-16 pb-6 lg:pb-10 bg-white">
                    <div className="max-w-[1440px] mx-auto px-4 md:px-10">
                        <div className="text-center mb-10 md:mb-16 reveal">
                            <h2 className="font-serif text-3xl md:text-5xl text-black mb-2">{t('section.bestsellers')}</h2>
                            <p className="font-sans text-muted">{t('home.bestsellers_sub')}</p>
                        </div>
                        <div className="grid grid-cols-2 lg:grid-cols-3 gap-6 md:gap-10">
                            {bestsellers.map((product, i) => (
                                <div key={product.id} className="reveal bg-white p-2 rounded-2xl shadow-sm border border-gray-100">
                                    <ProductCard product={product} />
                                </div>
                            ))}
                        </div>
                    </div>
                </section>

                {/* Section 8: Why Choose EYEMOOD — 4 Value Props */}
                <section ref={philosophyRef} className="pt-6 lg:pt-10 pb-8 md:pb-16 border-b border-gray-100">
                    <div className="max-w-[1440px] mx-auto px-4 md:px-10">
                        <div className="text-center mb-10 md:mb-16 reveal">
                            <h2 className="font-serif text-2xl md:text-4xl text-black uppercase tracking-tight">{t('home.why_choose')}</h2>
                        </div>
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-8 md:gap-12">
                            {philosophyItems.map((item, i) => (
                                <div key={i} className="text-center reveal">
                                    <div className="text-accent mb-4 flex justify-center [&_svg]:w-10 [&_svg]:h-10">{item.icon}</div>
                                    <h3 className="font-serif text-lg text-black mb-2">{item.title}</h3>
                                    <p className="font-sans text-xs md:text-sm text-muted leading-relaxed px-4">{item.desc}</p>
                                </div>
                            ))}
                        </div>
                    </div>
                </section>

                {/* Section 9: Featured Collection Full Width Banner */}
                <section className="relative h-[200px] md:h-[300px] max-h-[300px] overflow-hidden group" style={{ background: 'linear-gradient(to right, #3D2A00, #C8A00A)' }}>
                    <img src={featuredDesert} alt="" className="w-full h-full object-cover transition-transform duration-[2s] group-hover:scale-110" onError={(e) => e.target.style.display = 'none'} />
                    <div className="absolute inset-0 bg-black/40" />
                    <div className={`absolute inset-0 flex flex-col justify-center px-6 md:px-20 ${language === 'ar' ? 'items-end text-right' : 'items-start text-left'}`}>
                        <p className="font-mono text-[10px] text-white/70 tracking-widest uppercase mb-2">{t('section.featured')}</p>
                        <h2 className="font-serif text-3xl md:text-6xl text-white mb-4">{t('home.desert_sun_edit')}</h2>
                        <p className="font-sans text-sm md:text-lg text-white/90 mb-8 max-w-lg">{t('home.desert_sun_sub')}</p>
                        <Link to="/eyeglasses" className="bg-white text-black px-8 py-3 font-mono text-xs tracking-widest uppercase hover:bg-accent hover:text-white transition-colors">
                            {t('home.explore_collection')}
                        </Link>
                    </div>
                </section>

                {/* Section 10: Email Subscription Strip */}
                <section ref={emailRef} className="py-8 md:py-16 bg-[#F7F4EF]">
                    <div className="max-w-[1440px] mx-auto px-4 md:px-10 text-center">
                        <div className="max-w-2xl mx-auto reveal">
                            <h2 className="font-serif text-3xl md:text-4xl text-black mb-3">{t('home.stay_in_frame')}</h2>
                            <p className="font-sans text-sm text-muted mb-8">{t('home.stay_in_frame_sub')}</p>
                            <form className="flex flex-col md:flex-row gap-3 md:gap-0 max-w-md mx-auto" onSubmit={(e) => e.preventDefault()}>
                                <input
                                    type="email"
                                    placeholder="your@email.com"
                                    className="flex-1 bg-white border border-gray-200 px-6 py-4 text-sm focus:outline-none focus:border-accent"
                                />
                                <button type="submit" className="bg-accent text-white px-8 py-4 font-mono text-xs tracking-widest uppercase hover:bg-accent-dark transition-colors">
                                    {t('footer.subscribe_button')}
                                </button>
                            </form>
                        </div>
                    </div>
                </section>
            </main>
        );
    }

    return (
        <main>
            {/* Hero */}
            <HeroSection />

            {/* New Arrivals - horizontal scroll */}
            <section ref={arrivalsRef} className="py-10 md:py-28 overflow-hidden">
                <div className="max-w-[1440px] mx-auto px-4 md:px-10">
                    <div className="flex items-end justify-between mb-5 md:mb-10">
                        <div className="reveal">
                            <p className="font-mono text-[10px] tracking-[0.3em] uppercase text-accent mb-1 md:mb-2">{t('section.just_dropped')}</p>
                            <h2 className="font-serif text-2xl md:text-display-sm text-off-white">{t('section.new_arrivals')}</h2>
                        </div>
                        <Link to="/eyeglasses" className="reveal font-mono text-xs tracking-widest uppercase text-muted hover:text-accent transition-colors duration-300 hidden md:flex items-center gap-2">
                            {t('section.view_all')} <span className="rtl-flip">→</span>
                        </Link>
                    </div>
                </div>
                <div className="flex gap-3 md:gap-4 overflow-x-auto px-4 md:px-10 pb-4 scrollbar-hide max-w-[1440px] mx-auto">
                    {newArrivals.map((product, i) => (
                        <div
                            key={product.id}
                            className="reveal min-w-[calc(47vw)] md:min-w-[320px] flex-shrink-0"
                            style={{ transitionDelay: `${i * 100}ms` }}
                        >
                            <ProductCard product={product} compact />
                        </div>
                    ))}
                </div>
            </section>

            {/* Philosophy / Brand Values */}
            <section ref={philosophyRef} className="py-10 md:py-28 border-y border-white/[0.06]">
                <div className="max-w-[1440px] mx-auto px-4 md:px-10">
                    <div className="text-center mb-6 md:mb-16 reveal">
                        <p className="font-mono text-[10px] tracking-[0.3em] uppercase text-accent mb-1 md:mb-3">{t('section.our_promise')}</p>
                        <h2 className="font-serif text-2xl md:text-display-sm text-off-white">{t('section.built_different')}</h2>
                    </div>
                    <div className="grid grid-cols-3 md:grid-cols-3 gap-2 md:gap-12">
                        {philosophyItems.map((item, i) => (
                            <div key={item.title} className={`reveal reveal-delay-${i + 1} text-center`}>
                                <div className="text-accent mb-2 md:mb-5 flex justify-center [&_svg]:w-5 [&_svg]:h-5 md:[&_svg]:w-7 md:[&_svg]:h-7">{item.icon}</div>
                                <h3 className="font-serif text-xs md:text-xl text-off-white mb-0 md:mb-3">{item.title}</h3>
                                <p className="font-sans text-sm text-muted leading-relaxed hidden md:block">{item.desc}</p>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* ── Category Cards ── */}
            <section ref={categoriesRef} className="py-10 md:py-32">
                <div className="max-w-[1440px] mx-auto px-4 md:px-10">
                    <div className="text-center mb-8 md:mb-14 reveal">
                        <p className="font-mono text-[10px] tracking-[0.3em] uppercase text-accent mb-1 md:mb-3">{t('section.featured')}</p>
                        <h2 className="font-serif text-2xl md:text-display-sm text-off-white">{t('cat.explore_categories')}</h2>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 md:gap-6">
                        {categoryCards.map((card, i) => (
                            <Link
                                key={card.key}
                                to={card.path}
                                className={`reveal reveal-delay-${i + 1} group relative block overflow-hidden aspect-[4/5] md:aspect-[3/4]`}
                            >
                                <img
                                    src={card.image}
                                    alt={t(card.titleKey)}
                                    className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                                />
                                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/30 to-transparent" />
                                <div className="absolute inset-0 flex flex-col justify-end p-6 md:p-8">
                                    <h3 className="font-serif text-2xl md:text-3xl text-off-white mb-2">{t(card.titleKey)}</h3>
                                    <p className="font-sans text-sm text-muted/80 mb-4">{t(card.descKey)}</p>
                                    <span className="inline-flex items-center gap-2 font-mono text-xs tracking-[0.15em] uppercase text-accent group-hover:gap-3 transition-all duration-300">
                                        {t('cat.shop_now')} <span className="rtl-flip">→</span>
                                    </span>
                                </div>
                            </Link>
                        ))}
                    </div>
                </div>
            </section>

            {/* Bestsellers */}
            <section ref={bestsellersRef} className="py-10 md:py-28 bg-surface">
                <div className="max-w-[1440px] mx-auto px-4 md:px-10">
                    <div className="flex items-end justify-between mb-5 md:mb-10">
                        <div className="reveal">
                            <p className="font-mono text-[10px] tracking-[0.3em] uppercase text-accent mb-1 md:mb-2">{t('section.most_loved')}</p>
                            <h2 className="font-serif text-2xl md:text-display-sm text-off-white">{t('section.bestsellers')}</h2>
                        </div>
                        <Link to="/eyeglasses" className="reveal font-mono text-xs tracking-widest uppercase text-muted hover:text-accent transition-colors duration-300 hidden md:flex items-center gap-2">
                            {t('section.view_all')} <span className="rtl-flip">→</span>
                        </Link>
                    </div>
                    <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-3 gap-2 md:gap-px bg-white/[0.04]">
                        {bestsellers.map((product, i) => (
                            <div key={product.id} className={`reveal reveal-delay-${Math.min(i + 1, 4)} bg-surface`}>
                                <ProductCard product={product} compact />
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* Email Signup */}
            <section ref={emailRef} className="py-10 md:py-28 border-y border-white/[0.06]">
                <div className="max-w-[1440px] mx-auto px-4 md:px-10 text-center">
                    <div className="max-w-xl mx-auto">
                        <p className="font-mono text-[10px] tracking-[0.3em] uppercase text-accent mb-2 md:mb-4 reveal">{t('footer.subscribe_heading')}</p>
                        <h2 className="font-serif text-2xl md:text-5xl text-off-white mb-3 md:mb-4 reveal reveal-delay-1">
                            {language === 'ar' ? (
                                <>إصدارات جديدة. وصول مبكر.<br />بدون ضجيج.</>
                            ) : (
                                <>New drops. Early access.<br />No noise.</>
                            )}
                        </h2>
                        <p className="font-sans text-xs md:text-sm text-muted mb-6 md:mb-8 reveal reveal-delay-2">
                            {t('home.email_desc')}
                        </p>
                        <form
                            className="flex flex-col sm:flex-row gap-0 max-w-md mx-auto reveal reveal-delay-3"
                            onSubmit={(e) => e.preventDefault()}
                        >
                            <input
                                type="email"
                                placeholder="your@email.com"
                                className="flex-1 bg-surface border border-white/[0.08] text-off-white font-sans text-sm px-5 py-4 outline-none focus:border-accent/50 transition-colors duration-300 placeholder-muted/40"
                            />
                            <button
                                type="submit"
                                className="bg-accent text-black font-mono text-xs tracking-widest uppercase px-6 py-4 min-h-[48px] hover:bg-accent-dark transition-colors duration-300 whitespace-nowrap"
                            >
                                {t('footer.subscribe_button')}
                            </button>
                        </form>
                    </div>
                </div>
            </section>
        </main>
    );
}
