import { Link } from 'react-router-dom';
import { useEffect, useRef } from 'react';

export default function HeroSection() {
    const headlineRef = useRef(null);

    useEffect(() => {
        const el = headlineRef.current;
        if (!el) return;
        setTimeout(() => {
            el.classList.add('visible');
        }, 100);
    }, []);

    return (
        <section className="relative min-h-screen flex items-end bg-black overflow-hidden">
            {/* Background image */}
            <div className="absolute inset-0">
                <img
                    src="https://images.unsplash.com/photo-1574258495973-f010dfbb5371?w=1600&q=90"
                    alt="EYEMOOD Hero"
                    className="w-full h-full object-cover opacity-50"
                    fetchpriority="high"
                />
                {/* Top-to-bottom gradient anchor so headline stays readable */}
                <div className="absolute inset-0 bg-gradient-to-t from-black via-black/50 to-transparent" />
                {/* Left-to-right overlay — switches between dark and ivory in CSS */}
                <div className="hero-gradient-overlay absolute inset-0" />
            </div>

            {/* Content */}
            <div className="relative z-10 max-w-[1440px] mx-auto px-6 md:px-10 pt-32 pb-20 md:pb-32 w-full">
                <div ref={headlineRef} className="reveal max-w-4xl">
                    <h1 className="font-serif text-display text-off-white leading-[0.92] mb-8">
                        Frames for<br />
                        <span className="italic text-accent">the considered</span><br />
                        eye.
                    </h1>
                    <p className="font-sans text-base md:text-lg text-muted max-w-md mb-10 leading-relaxed">
                        Handcrafted optical precision meets editorial vision. Each frame designed for those who see the world differently.
                    </p>
                    <div className="flex flex-col sm:flex-row gap-4">
                        <Link
                            to="/shop"
                            className="inline-flex items-center gap-3 bg-accent text-black font-mono text-xs tracking-[0.2em] uppercase px-8 py-4 hover:bg-accent-dark transition-colors duration-400 w-fit"
                        >
                            Shop Now
                            <svg width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                                <line x1="5" y1="12" x2="19" y2="12" />
                                <polyline points="12 5 19 12 12 19" />
                            </svg>
                        </Link>
                        <Link
                            to="/about"
                            className="inline-flex items-center gap-3 border border-white/[0.15] text-off-white font-mono text-xs tracking-[0.2em] uppercase px-8 py-4 hover:border-accent/50 hover:text-accent transition-all duration-400 w-fit"
                        >
                            Our Story
                        </Link>
                    </div>
                </div>

                {/* Scroll indicator */}
                <div className="absolute bottom-8 right-10 hidden md:flex flex-col items-center gap-2">
                    <div className="w-px h-12 bg-gradient-to-b from-transparent to-accent/50" />
                    <span className="font-mono text-[9px] tracking-[0.3em] uppercase text-muted rotate-180" style={{ writingMode: 'vertical-rl' }}>
                        Scroll to explore
                    </span>
                </div>
            </div>
        </section>
    );
}
