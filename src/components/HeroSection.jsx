import { Link } from 'react-router-dom';
import { useEffect, useRef } from 'react';
import { useLanguage } from '../context/LanguageContext';

export default function HeroSection() {
    const { t, language } = useLanguage();
    const headlineRef = useRef(null);

    useEffect(() => {
        const el = headlineRef.current;
        if (!el) return;
        setTimeout(() => {
            el.classList.add('visible');
        }, 100);
    }, []);

    return (
        <section className="relative h-screen bg-black overflow-hidden flex flex-col">
            {/* Background image */}
            <div className="absolute inset-0">
                {/* Desktop image */}
                <img
                    src="https://images.unsplash.com/photo-1574258495973-f010dfbb5371?w=1600&q=90"
                    alt="EYEMOOD Hero"
                    className="hidden md:block w-full h-full object-cover opacity-50"
                    fetchPriority="high"
                />
                {/* Mobile image — portrait-oriented dramatic eyewear */}
                <img
                    src="https://images.unsplash.com/photo-1508296695146-257a814070b4?w=800&q=90"
                    alt="EYEMOOD Hero"
                    className="block md:hidden w-full h-full object-cover object-top opacity-60"
                    fetchPriority="high"
                />
                {/* Top-to-bottom gradient */}
                <div className="absolute inset-0 bg-gradient-to-t from-black via-black/50 to-transparent" />
                <div className="hero-gradient-overlay absolute inset-0" />
            </div>

            {/* Content — mt-auto on desktop pushes to bottom, pt on mobile pushes below navbar */}
            <div className="relative z-10 max-w-[1440px] mx-auto px-4 md:px-10 w-full pt-[80px] md:pt-[30vh] pb-8 md:pb-16">
                <div ref={headlineRef} className="reveal max-w-4xl">
                    <h1 className="font-serif text-4xl md:text-display text-off-white leading-[0.92] mb-4 md:mb-8">
                        {language === 'ar' ? (
                            <>إطارات<br /><span className="font-bold text-accent">للعيون الواعية</span></>
                        ) : (
                            <>Frames for<br /><span className="italic text-accent">the considered</span><br />eye.</>
                        )}
                    </h1>
                    <p className="font-sans text-sm md:text-lg text-muted max-w-md mb-6 md:mb-10 leading-relaxed">
                        {t('hero.subtext')}
                    </p>
                    <div className="flex flex-col sm:flex-row gap-3 md:gap-4">
                        <Link
                            to="/shop"
                            className="inline-flex items-center justify-center gap-3 bg-accent text-black font-mono text-xs tracking-[0.2em] uppercase px-8 py-4 min-h-[48px] hover:bg-accent-dark transition-colors duration-400 w-full sm:w-fit"
                        >
                            {t('hero.shop_now')}
                            <svg width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                                <line x1="5" y1="12" x2="19" y2="12" />
                                <polyline points="12 5 19 12 12 19" />
                            </svg>
                        </Link>
                        <Link
                            to="/about"
                            className="inline-flex items-center justify-center gap-3 border border-white/[0.15] text-off-white font-mono text-xs tracking-[0.2em] uppercase px-8 py-4 min-h-[48px] hover:border-accent/50 hover:text-accent transition-all duration-400 w-full sm:w-fit"
                        >
                            {t('hero.our_story')}
                        </Link>
                    </div>
                </div>
            </div>

            {/* Scroll indicator */}
            <div className="absolute bottom-8 right-10 hidden md:flex flex-col items-center gap-2 z-10">
                <div className="w-px h-12 bg-gradient-to-b from-transparent to-accent/50" />
                <span className="font-mono text-[9px] tracking-[0.3em] uppercase text-muted rotate-180" style={{ writingMode: 'vertical-rl' }}>
                    {language === 'ar' ? 'التمرير للاستكشاف' : 'Scroll to explore'}
                </span>
            </div>
        </section>
    );
}
