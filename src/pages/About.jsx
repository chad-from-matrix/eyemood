import { useEffect, useRef } from 'react';
import { useLanguage } from '../context/LanguageContext';

export default function About() {
    const sectionRef = useRef(null);
    const { t, language } = useLanguage();

    useEffect(() => {
        document.title = 'About — EYEMOOD';
    }, []);

    const values = [
        {
            number: '01',
            title: t('value.1_title'),
            desc: t('value.1_desc'),
        },
        {
            number: '02',
            title: t('value.2_title'),
            desc: t('value.2_desc'),
        },
        {
            number: '03',
            title: t('value.3_title'),
            desc: t('value.3_desc'),
        },
    ];

    useEffect(() => {
        const el = sectionRef.current;
        if (!el) return;
        const observer = new IntersectionObserver(
            ([entry]) => {
                if (entry.isIntersecting) {
                    el.querySelectorAll('.reveal').forEach((r, i) => {
                        setTimeout(() => r.classList.add('visible'), i * 130);
                    });
                }
            },
            { threshold: 0.05 }
        );
        observer.observe(el);
        return () => observer.disconnect();
    }, []);

    return (
        <main ref={sectionRef} className="min-h-screen pt-20 md:pt-24">
            {/* Hero */}
            <section className="relative h-[60vh] min-h-[400px] flex items-end overflow-hidden">
                <img
                    src="https://images.unsplash.com/photo-1556306535-0f09a537f0a3?w=1600&q=90"
                    alt="EYEMOOD Studio"
                    className="absolute inset-0 w-full h-full object-cover opacity-35"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black via-black/50 to-transparent" />
                <div className="relative z-10 max-w-[1440px] mx-auto px-6 md:px-10 pb-16 w-full">
                    <p className="font-mono text-[10px] tracking-[0.3em] uppercase text-accent mb-3 reveal">{t('about.our_story')}</p>
                    <h1 className="font-serif text-display text-off-white leading-[0.92] reveal reveal-delay-1">
                        {language === 'ar' ? (
                            <>{t('about.hero_headline_1')}<br /><span className="font-bold">{t('about.hero_headline_2')}</span></>
                        ) : (
                            <>{t('about.hero_headline_1')}<br /><span className="italic">{t('about.hero_headline_2')}</span></>
                        )}
                    </h1>
                </div>
            </section>

            {/* Brand Story */}
            <section className="py-20 md:py-32">
                <div className="max-w-[1440px] mx-auto px-6 md:px-10">
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 lg:gap-24 items-center">
                        {/* Text */}
                        <div>
                            <p className="font-mono text-[10px] tracking-[0.3em] uppercase text-accent mb-6 reveal">{t('about.founded')}</p>
                            <h2 className="font-serif text-4xl md:text-5xl text-off-white leading-tight mb-8 reveal reveal-delay-1">
                                {t('about.born_from')}
                            </h2>
                            <div className="space-y-5 reveal reveal-delay-2">
                                <p className="font-sans text-sm text-muted leading-relaxed">
                                    {t('about.story_p1')}
                                </p>
                                <p className="font-sans text-sm text-muted leading-relaxed">
                                    {t('about.story_p2')}
                                </p>
                                <p className="font-sans text-sm text-muted leading-relaxed">
                                    {t('about.story_p3')}
                                </p>
                            </div>
                        </div>

                        {/* Images: split layout */}
                        <div className="grid grid-cols-2 gap-4">
                            <div className="col-span-2 aspect-[16/9] overflow-hidden reveal">
                                <img
                                    src="https://images.unsplash.com/photo-1572635196237-14b3f281503f?w=800&q=80"
                                    alt="Studio process"
                                    className="w-full h-full object-cover hover:scale-105 transition-transform duration-700"
                                />
                            </div>
                            <div className="aspect-square overflow-hidden reveal reveal-delay-1">
                                <img
                                    src="https://images.unsplash.com/photo-1511499767150-a48a237f0083?w=400&q=80"
                                    alt="Frame detail"
                                    className="w-full h-full object-cover hover:scale-105 transition-transform duration-700"
                                />
                            </div>
                            <div className="aspect-square overflow-hidden reveal reveal-delay-2">
                                <img
                                    src="https://images.unsplash.com/photo-1582142839970-2b9e04b60f65?w=400&q=80"
                                    alt="Craftsmanship"
                                    className="w-full h-full object-cover hover:scale-105 transition-transform duration-700"
                                />
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            {/* Founder Quote */}
            <section className="py-20 md:py-32 border-y border-white/[0.06] bg-surface">
                <div className="max-w-4xl mx-auto px-6 md:px-10 text-center">
                    <svg width="32" height="32" fill="currentColor" viewBox="0 0 24 24" className="text-accent/40 mx-auto mb-8 reveal">
                        <path d="M14.017 21v-7.391c0-5.704 3.731-9.57 8.983-10.609l.995 2.151c-2.432.917-3.995 3.638-3.995 5.849h4v10h-9.983zm-14.017 0v-7.391c0-5.704 3.748-9.57 9-10.609l.996 2.151c-2.433.917-3.996 3.638-3.996 5.849h3.983v10h-9.983z" />
                    </svg>
                    <blockquote className={`font-serif text-3xl md:text-5xl text-off-white ${language === 'en' ? 'italic' : 'font-bold'} leading-tight mb-8 reveal reveal-delay-1`}>
                        {t('about.quote')}
                    </blockquote>
                    <div className="reveal reveal-delay-2">
                        <div className="w-16 h-px bg-accent mx-auto mb-4" />
                        <p className="font-mono text-xs tracking-[0.3em] uppercase text-muted">{t('about.founder')}</p>
                    </div>
                </div>
            </section>

            {/* Values */}
            <section className="py-20 md:py-32">
                <div className="max-w-[1440px] mx-auto px-6 md:px-10">
                    <div className="mb-16">
                        <p className="font-mono text-[10px] tracking-[0.3em] uppercase text-accent mb-3 reveal">{t('about.what_guides')}</p>
                        <h2 className="font-serif text-display-sm text-off-white reveal reveal-delay-1">{t('about.our_values')}</h2>
                    </div>

                    <div className={`grid grid-cols-1 md:grid-cols-3 gap-0 border-white/[0.06] ${language === 'ar' ? 'border-r' : 'border-l'}`}>
                        {values.map((val, i) => (
                            <div
                                key={val.number}
                                className={`reveal reveal-delay-${i + 1} p-8 md:p-10 border-b md:border-b-0 border-white/[0.06] ${language === 'ar' ? 'border-l' : 'border-r'}`}
                            >
                                <p className="font-mono text-5xl text-accent/20 mb-6">{val.number}</p>
                                <h3 className="font-serif text-2xl text-off-white mb-4">{val.title}</h3>
                                <p className="font-sans text-sm text-muted leading-relaxed">{val.desc}</p>
                            </div>
                        ))}
                    </div>
                </div>
            </section>
        </main>
    );
}
