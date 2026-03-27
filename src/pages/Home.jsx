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
        <div className="flex gap-4 md:gap-8 justify-center mt-6">
            {Object.entries(timeLeft).map(([unit, value]) => (
                <div key={unit} className="text-center">
                    <div className="font-serif text-2xl md:text-4xl text-black">{value || '00'}</div>
                    <div className="font-mono text-[10px] uppercase tracking-widest text-muted">{unit}</div>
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

    useEffect(() => {
        if (theme === 'light') {
            const interval = setInterval(() => setHeroSlide((p) => (p + 1) % 3), 5000);
            return () => clearInterval(interval);
        }
    }, [theme]);

    if (theme === 'light') {
        return (
            <main className="bg-white text-black min-h-screen">
                {/* Section 2: Main Hero Banner (Slider) */}
                <section className="relative w-full h-[280px] md:h-[520px] overflow-hidden">
                    {heroSlides.map((slide, i) => (
                        <div
                            key={i}
                            className={`absolute inset-0 transition-all duration-700 ease-in-out ${heroSlide === i ? 'opacity-100 translate-x-0' : 'opacity-0 translate-x-full'}`}
                            style={{ background: slide.fallback }}
                        >
                            <img src={slide.image} alt="" className="w-full h-full object-cover" onError={(e) => e.target.style.display = 'none'} />
                            <div className="absolute inset-0 bg-gradient-to-r from-black/60 via-black/20 to-transparent" />
                            <div className={`absolute inset-0 flex flex-col justify-center px-6 md:px-20 max-w-2xl ${language === 'ar' ? 'items-end text-right' : 'items-start text-left'}`}>
                                <p className="font-mono text-[10px] md:text-xs tracking-widest text-white/80 mb-2 uppercase">{slide.label}</p>
                                <h1 className="font-serif text-3xl md:text-6xl text-white mb-4 leading-tight">{slide.headline}</h1>
                                <p className="font-sans text-sm md:text-lg text-white/90 mb-6 md:mb-8">{slide.sub}</p>
                                <Link
                                    to={slide.link}
                                    className={`px-6 md:px-10 py-3 md:py-4 font-mono text-[10px] md:text-xs tracking-widest uppercase transition-all duration-300 ${slide.color === 'gold' ? 'bg-accent text-white hover:bg-accent-dark' : 'bg-black text-white hover:bg-gray-900'}`}
                                >
                                    {slide.cta}
                                </Link>
                            </div>
                        </div>
                    ))}
                    {/* Dots */}
                    <div className="absolute bottom-6 left-1/2 -translate-x-1/2 flex gap-2 z-10">
                        {heroSlides.map((_, i) => (
                            <button
                                key={i}
                                onClick={() => setHeroSlide(i)}
                                className={`w-2 h-2 rounded-full transition-all ${heroSlide === i ? 'bg-white w-6' : 'bg-white/40'}`}
                            />
                        ))}
                    </div>
                </section>

                {/* Section 3: Category Shortcut Icons Row */}
                <section className="py-8 md:py-16">
                    <div className="max-w-[1440px] mx-auto px-4 md:px-10">
                        <div className="flex gap-4 md:grid md:grid-cols-4 overflow-x-auto scrollbar-hide pb-4">
                            {lightCategoryCards.map((card) => (
                                <Link
                                    key={card.key}
                                    to={card.path}
                                    className="relative flex-shrink-0 w-40 h-36 md:w-auto md:h-44 rounded-xl overflow-hidden group shadow-sm"
                                    style={{ backgroundColor: card.fallback }}
                                >
                                    <img src={card.image} alt="" className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 group-hover:scale-110" onError={(e) => e.target.style.display = 'none'} />
                                    <div className="absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-black/70 to-transparent" />
                                    <div className="absolute inset-x-0 bottom-4 text-center">
                                        <span className="font-serif text-white text-lg md:text-xl tracking-wide">{t(card.titleKey)}</span>
                                    </div>
                                </Link>
                            ))}
                        </div>
                    </div>
                </section>

                {/* Section 4: Promotional Double Banner Row */}
                <section className="py-6 md:py-10 bg-[#F7F4EF]">
                    <div className="max-w-[1440px] mx-auto px-4 md:px-10">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <Link to="/eyeglasses" className="relative h-48 md:h-64 rounded-2xl overflow-hidden group" style={{ background: 'linear-gradient(to right, #1A1814, #3D3020)' }}>
                                <img src={promoMen} alt="" className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105" onError={(e) => e.target.style.display = 'none'} />
                                <div className="absolute inset-0 bg-black/30 flex flex-col justify-end p-6 md:p-10">
                                    <h2 className="font-serif text-2xl md:text-3xl text-white mb-2">{t('home.him_banner_title')}</h2>
                                    <span className="text-white text-sm underline underline-offset-4">{t('section.view_all')}</span>
                                </div>
                            </Link>
                            <Link to="/eyeglasses?category=kids" className="relative h-48 md:h-64 rounded-2xl overflow-hidden group" style={{ background: 'linear-gradient(to right, #1A2A3A, #0C1A2A)' }}>
                                <img src={promoKids} alt="" className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105" onError={(e) => e.target.style.display = 'none'} />
                                <div className="absolute inset-0 bg-black/30 flex flex-col justify-end p-6 md:p-10">
                                    <h2 className="font-serif text-2xl md:text-3xl text-white mb-2">{t('home.kids_banner_title')}</h2>
                                    <span className="text-white text-sm underline underline-offset-4">{t('section.view_all')}</span>
                                </div>
                            </Link>
                        </div>
                    </div>
                </section>

                {/* Section 5: New Arrivals Section */}
                <section ref={arrivalsRef} className="py-12 md:py-24">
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
                <section className="py-16 md:py-24 bg-gradient-to-r from-[#C8A00A] to-[#E8B84B] text-white overflow-hidden relative">
                    <div className="max-w-[1440px] mx-auto px-4 md:px-10 text-center relative z-10">
                        <h2 className="font-serif text-4xl md:text-7xl mb-2">{t('home.summer_sale_title')}</h2>
                        <p className="font-mono text-lg md:text-2xl tracking-[0.2em] mb-4">{t('home.up_to_40_off')}</p>
                        <p className="font-sans text-white/80 mb-8">{t('home.sale_limited_time')}</p>
                        <CountdownTimer targetDate={new Date(Date.now() + 30 * 24 * 60 * 60 * 1000)} />
                        <Link
                            to="/eyeglasses"
                            className="inline-block mt-12 px-8 py-4 bg-black text-white font-mono text-sm tracking-widest uppercase hover:bg-gray-900 transition-all rounded-full"
                        >
                            {t('home.shop_the_sale')}
                        </Link>
                    </div>
                    {/* Decorative circles */}
                    <div className="absolute top-0 right-0 w-64 h-64 bg-white/10 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2" />
                    <div className="absolute bottom-0 left-0 w-96 h-96 bg-black/10 rounded-full blur-3xl translate-y-1/2 -translate-x-1/2" />
                </section>

                {/* Section 7: Bestsellers Grid */}
                <section ref={bestsellersRef} className="py-12 md:py-24 bg-white">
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
                <section ref={philosophyRef} className="py-12 md:py-24 border-y border-gray-100">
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
                <section className="relative h-[300px] md:h-[450px] overflow-hidden group" style={{ background: 'linear-gradient(to right, #3D2A00, #C8A00A)' }}>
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
                <section ref={emailRef} className="py-12 md:py-20 bg-[#F7F4EF]">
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
