import { useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import HeroSection from '../components/HeroSection';
import ProductCard from '../components/ProductCard';
import { products } from '../data/products';
import { useLanguage } from '../context/LanguageContext';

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

export default function Home() {
    const { t, language } = useLanguage();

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
            title: t('value.handcrafted'),
            desc: t('value.handcrafted_desc'),
        },
        {
            icon: (
                <svg width="28" height="28" fill="none" stroke="currentColor" strokeWidth="1.2" viewBox="0 0 24 24">
                    <circle cx="12" cy="12" r="3" />
                    <path d="M12 1v4M12 19v4M4.22 4.22l2.83 2.83M16.95 16.95l2.83 2.83M1 12h4M19 12h4M4.22 19.78l2.83-2.83M16.95 7.05l2.83-2.83" />
                </svg>
            ),
            title: t('value.uv400'),
            desc: t('value.uv400_desc'),
        },
        {
            icon: (
                <svg width="28" height="28" fill="none" stroke="currentColor" strokeWidth="1.2" viewBox="0 0 24 24">
                    <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
                </svg>
            ),
            title: t('value.lifetime'),
            desc: t('value.lifetime_desc'),
        },
    ];

    const newArrivals = products.filter((p) => p.isNew).slice(0, 4);
    const bestsellers = products.filter((p) => p.isBestseller).slice(0, 6);

    const philosophyRef = useRevealOnScroll();
    const arrivalsRef = useRevealOnScroll();
    const bestsellersRef = useRevealOnScroll();
    const categoriesRef = useRevealOnScroll();
    const emailRef = useRevealOnScroll();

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
