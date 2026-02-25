import { useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import HeroSection from '../components/HeroSection';
import ProductCard from '../components/ProductCard';
import { products } from '../data/products';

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

const philosophyItems = [
    {
        icon: (
            <svg width="28" height="28" fill="none" stroke="currentColor" strokeWidth="1.2" viewBox="0 0 24 24">
                <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2z" />
                <path d="M12 6v6l4 2" />
            </svg>
        ),
        title: 'Handcrafted',
        desc: 'Each frame is crafted by hand in our partnered ateliers across Italy and Japan. Hours of precision, built to last decades.',
    },
    {
        icon: (
            <svg width="28" height="28" fill="none" stroke="currentColor" strokeWidth="1.2" viewBox="0 0 24 24">
                <circle cx="12" cy="12" r="3" />
                <path d="M12 1v4M12 19v4M4.22 4.22l2.83 2.83M16.95 16.95l2.83 2.83M1 12h4M19 12h4M4.22 19.78l2.83-2.83M16.95 7.05l2.83-2.83" />
            </svg>
        ),
        title: 'UV400 Protection',
        desc: 'All tinted and photochromic lenses provide full UV400 protection — blocking 100% of harmful UVA and UVB rays.',
    },
    {
        icon: (
            <svg width="28" height="28" fill="none" stroke="currentColor" strokeWidth="1.2" viewBox="0 0 24 24">
                <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
            </svg>
        ),
        title: 'Lifetime Guarantee',
        desc: 'Every pair comes with a lifetime frame guarantee. We stand behind our craft. If it breaks, we fix or replace it.',
    },
];

export default function Home() {
    const newArrivals = products.filter((p) => p.isNew).slice(0, 4);
    const bestsellers = products.filter((p) => p.isBestseller).slice(0, 6);
    const featured = products.find((p) => p.isBestseller && p.isNew) || products[5];

    const philosophyRef = useRevealOnScroll();
    const arrivalsRef = useRevealOnScroll();
    const bestsellersRef = useRevealOnScroll();
    const featuredRef = useRevealOnScroll();
    const emailRef = useRevealOnScroll();

    return (
        <main>
            {/* Hero */}
            <HeroSection />

            {/* New Arrivals - horizontal scroll */}
            <section ref={arrivalsRef} className="py-20 md:py-28 overflow-hidden">
                <div className="max-w-[1440px] mx-auto px-6 md:px-10">
                    <div className="flex items-end justify-between mb-10">
                        <div className="reveal">
                            <p className="font-mono text-[10px] tracking-[0.3em] uppercase text-accent mb-2">Just Dropped</p>
                            <h2 className="font-serif text-display-sm text-off-white">New Arrivals</h2>
                        </div>
                        <Link to="/shop?filter=new" className="reveal font-mono text-xs tracking-widest uppercase text-muted hover:text-accent transition-colors duration-300 hidden md:block">
                            View All →
                        </Link>
                    </div>
                </div>
                <div className="flex gap-4 overflow-x-auto px-6 md:px-10 pb-4 scrollbar-hide max-w-[1440px] mx-auto">
                    {newArrivals.map((product, i) => (
                        <div
                            key={product.id}
                            className="reveal min-w-[280px] md:min-w-[320px] flex-shrink-0"
                            style={{ transitionDelay: `${i * 100}ms` }}
                        >
                            <ProductCard product={product} />
                        </div>
                    ))}
                </div>
            </section>

            {/* Philosophy */}
            <section ref={philosophyRef} className="py-20 md:py-28 border-y border-white/[0.06]">
                <div className="max-w-[1440px] mx-auto px-6 md:px-10">
                    <div className="text-center mb-16 reveal">
                        <p className="font-mono text-[10px] tracking-[0.3em] uppercase text-accent mb-3">Our Promise</p>
                        <h2 className="font-serif text-display-sm text-off-white">Built different.</h2>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-12">
                        {philosophyItems.map((item, i) => (
                            <div key={item.title} className={`reveal reveal-delay-${i + 1} text-center`}>
                                <div className="text-accent mb-5 flex justify-center ">{item.icon}</div>
                                <h3 className="font-serif text-xl text-off-white mb-3">{item.title}</h3>
                                <p className="font-sans text-sm text-muted leading-relaxed">{item.desc}</p>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* Featured Collection */}
            <section ref={featuredRef} className="py-20 md:py-32">
                <div className="max-w-[1440px] mx-auto px-6 md:px-10">
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-0 items-center">
                        {/* Image */}
                        <div className="reveal relative">
                            <img
                                src={featured.images[0]}
                                alt={featured.name}
                                className="w-full aspect-[5/4] object-cover"
                            />
                            <div className="absolute -bottom-4 -right-4 bg-surface border border-white/[0.08] p-4 hidden md:block">
                                <p className="font-mono text-[10px] tracking-widest uppercase text-muted mb-1">Featured</p>
                                <p className="font-serif text-lg text-off-white">{featured.name}</p>
                                <p className="font-mono text-sm text-accent mt-1">${featured.price}</p>
                            </div>
                        </div>

                        {/* Text */}
                        <div className="reveal reveal-delay-2 lg:pl-20">
                            <p className="font-mono text-[10px] tracking-[0.3em] uppercase text-accent mb-4">Featured Collection</p>
                            <h2 className="font-serif text-display-sm text-off-white mb-6 leading-tight">
                                The art of<br /><span className="italic">seeing clearly.</span>
                            </h2>
                            <p className="font-sans text-sm text-muted leading-relaxed max-w-md mb-8">
                                Our signature collection draws from architectural minimalism and editorial fashion. Clean geometry, precise craftsmanship, and lenses that perform as well as they look.
                            </p>
                            <Link
                                to={`/product/${featured.id}`}
                                className="inline-flex items-center gap-3 font-mono text-xs tracking-[0.2em] uppercase text-accent border border-accent/30 px-8 py-4 hover:bg-accent hover:text-black transition-all duration-400"
                            >
                                Shop the Piece
                            </Link>
                        </div>
                    </div>
                </div>
            </section>

            {/* Bestsellers */}
            <section ref={bestsellersRef} className="py-20 md:py-28 bg-surface">
                <div className="max-w-[1440px] mx-auto px-6 md:px-10">
                    <div className="flex items-end justify-between mb-10">
                        <div className="reveal">
                            <p className="font-mono text-[10px] tracking-[0.3em] uppercase text-accent mb-2">Most Loved</p>
                            <h2 className="font-serif text-display-sm text-off-white">Bestsellers</h2>
                        </div>
                        <Link to="/shop?filter=bestseller" className="reveal font-mono text-xs tracking-widest uppercase text-muted hover:text-accent transition-colors duration-300 hidden md:block">
                            View All →
                        </Link>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-px bg-white/[0.04]">
                        {bestsellers.map((product, i) => (
                            <div key={product.id} className={`reveal reveal-delay-${Math.min(i + 1, 4)} bg-surface`}>
                                <ProductCard product={product} />
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* Email Signup */}
            <section ref={emailRef} className="py-20 md:py-28 border-y border-white/[0.06]">
                <div className="max-w-[1440px] mx-auto px-6 md:px-10 text-center">
                    <div className="max-w-xl mx-auto">
                        <p className="font-mono text-[10px] tracking-[0.3em] uppercase text-accent mb-4 reveal">Stay in Focus</p>
                        <h2 className="font-serif text-4xl md:text-5xl text-off-white mb-4 reveal reveal-delay-1">
                            New drops. Early access.<br />No noise.
                        </h2>
                        <p className="font-sans text-sm text-muted mb-8 reveal reveal-delay-2">
                            Join the EYEMOOD inner circle for exclusive editorials, early access, and drops before they're public.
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
                                className="bg-accent text-black font-mono text-xs tracking-widest uppercase px-6 py-4 hover:bg-accent-dark transition-colors duration-300 whitespace-nowrap"
                            >
                                Subscribe
                            </button>
                        </form>
                    </div>
                </div>
            </section>
        </main>
    );
}
