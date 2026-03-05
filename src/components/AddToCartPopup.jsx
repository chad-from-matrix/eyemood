import { useEffect, useState } from 'react';
import { useCartPopup } from '../context/CartPopupContext';
import { useLanguage } from '../context/LanguageContext';

export default function AddToCartPopup({ onViewCart }) {
    const { popupVisible, popupProduct, hidePopup } = useCartPopup();
    const { t, language } = useLanguage();
    const isRTL = language === 'ar';
    const [animState, setAnimState] = useState('hidden'); // hidden | entering | visible | exiting

    useEffect(() => {
        if (popupVisible) {
            setAnimState('entering');
            const raf = requestAnimationFrame(() => {
                requestAnimationFrame(() => setAnimState('visible'));
            });
            return () => cancelAnimationFrame(raf);
        } else if (animState === 'visible' || animState === 'entering') {
            setAnimState('exiting');
            const t = setTimeout(() => setAnimState('hidden'), 350);
            return () => clearTimeout(t);
        }
    }, [popupVisible]);

    if (animState === 'hidden') return null;

    const transform = (() => {
        if (animState === 'entering') {
            // mobile: slide down from top; desktop: slide from right/left
            return 'translateY(-100%) md:translateX(0)';
        }
        if (animState === 'visible') return 'translateX(0) translateY(0)';
        if (animState === 'exiting') {
            return 'translateY(-100%) md:translateX(0)';
        }
        return '';
    })();

    return (
        <div
            className="add-to-cart-popup"
            dir={isRTL ? 'rtl' : 'ltr'}
            style={{
                position: 'fixed',
                top: '1rem',
                right: isRTL ? 'auto' : '1rem',
                left: isRTL ? '1rem' : 'auto',
                zIndex: 9999,
                pointerEvents: animState === 'hidden' ? 'none' : 'auto',
            }}
        >
            <div
                style={{
                    background: 'rgba(18, 18, 18, 0.97)',
                    backdropFilter: 'blur(12px)',
                    borderRadius: '6px',
                    padding: '14px 18px',
                    display: 'flex',
                    alignItems: 'flex-start',
                    gap: '12px',
                    minWidth: '280px',
                    maxWidth: '360px',
                    boxShadow: '0 8px 32px rgba(0,0,0,0.5)',
                    borderLeft: isRTL ? 'none' : '3px solid #C9A96E',
                    borderRight: isRTL ? '3px solid #C9A96E' : 'none',
                    transform:
                        animState === 'visible'
                            ? 'translateX(0) translateY(0)'
                            : animState === 'entering'
                                ? (typeof window !== 'undefined' && window.innerWidth < 768
                                    ? 'translateY(-120%)'
                                    : isRTL ? 'translateX(-120%)' : 'translateX(120%)')
                                : (typeof window !== 'undefined' && window.innerWidth < 768
                                    ? 'translateY(-120%)'
                                    : isRTL ? 'translateX(-120%)' : 'translateX(120%)'),
                    opacity: animState === 'visible' ? 1 : 0,
                    transition: 'transform 0.35s cubic-bezier(0.16, 1, 0.3, 1), opacity 0.35s ease',
                }}
            >
                {/* Gold checkmark */}
                <div style={{ flexShrink: 0, marginTop: '2px' }}>
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
                        <circle cx="12" cy="12" r="11" stroke="#C9A96E" strokeWidth="1.5" />
                        <path d="M7 12.5l3 3 7-7" stroke="#C9A96E" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                </div>

                {/* Text content */}
                <div style={{ flex: 1, minWidth: 0 }}>
                    <p style={{
                        color: '#F5F0E8',
                        fontSize: '14px',
                        fontWeight: 600,
                        margin: 0,
                        fontFamily: 'var(--font-sans, Inter, sans-serif)',
                        lineHeight: '1.3',
                    }}>
                        {t('popup.added_to_cart')}
                    </p>
                    <p style={{
                        color: 'rgba(245,240,232,0.5)',
                        fontSize: '12px',
                        margin: '3px 0 0',
                        fontFamily: 'var(--font-mono, monospace)',
                        lineHeight: '1.3',
                        whiteSpace: 'nowrap',
                        overflow: 'hidden',
                        textOverflow: 'ellipsis',
                    }}>
                        {popupProduct}
                    </p>
                    <button
                        onClick={() => {
                            hidePopup();
                            onViewCart && onViewCart();
                        }}
                        style={{
                            background: 'none',
                            border: 'none',
                            color: '#C9A96E',
                            fontSize: '11px',
                            fontFamily: 'var(--font-mono, monospace)',
                            letterSpacing: '0.1em',
                            textTransform: 'uppercase',
                            cursor: 'pointer',
                            padding: '4px 0 0',
                            marginTop: '2px',
                        }}
                    >
                        {t('popup.view_cart')}
                    </button>
                </div>

                {/* Close button */}
                <button
                    onClick={hidePopup}
                    style={{
                        background: 'none',
                        border: 'none',
                        cursor: 'pointer',
                        padding: '2px',
                        flexShrink: 0,
                        color: 'rgba(245,240,232,0.4)',
                        transition: 'color 0.2s',
                    }}
                    onMouseEnter={(e) => e.currentTarget.style.color = '#F5F0E8'}
                    onMouseLeave={(e) => e.currentTarget.style.color = 'rgba(245,240,232,0.4)'}
                    aria-label="Dismiss"
                >
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                        <line x1="18" y1="6" x2="6" y2="18" />
                        <line x1="6" y1="6" x2="18" y2="18" />
                    </svg>
                </button>
            </div>
        </div>
    );
}
