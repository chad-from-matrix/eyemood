import { useState, useEffect, useRef } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { useWishlist } from '../context/WishlistContext';
import { useLanguage } from '../context/LanguageContext';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import CartDrawer from './CartDrawer';


function LanguageToggle() {
    const { language, toggleLanguage } = useLanguage();
    const isEn = language === 'en';

    return (
        <button
            onClick={toggleLanguage}
            className="flex items-center rounded-full bg-surface-2 p-1 border border-border-light transition-colors duration-300"
            aria-label="Toggle language"
        >
            <span
                className={`text-[10px] font-mono px-2 py-0.5 rounded-full transition-colors duration-300 ${isEn ? 'bg-accent text-black font-bold' : 'text-muted'}`}
            >
                EN
            </span>
            <span
                className={`text-[10px] px-2 py-0.5 rounded-full transition-colors duration-300 ${!isEn ? 'bg-accent text-black font-bold' : 'text-muted'}`}
                style={{ fontFamily: "'Tajawal', sans-serif", fontSize: '10px' }}
            >
                عربي
            </span>
        </button>
    );
}

const navLinks = [
    { path: '/eyeglasses', labelKey: 'nav.eyeglasses' },
    { path: '/sunglasses', labelKey: 'nav.sunglasses' },
    { path: '/accessories', labelKey: 'nav.accessories' },
    { path: '/about', labelKey: 'nav.about' },
];

function ThemeToggle() {
    const { theme, toggleTheme } = useTheme();
    return (
        <button
            onClick={toggleTheme}
            className="text-muted hover:text-off-white transition-colors duration-300"
            aria-label="Toggle theme"
        >
            {theme === 'light' ? (
                <svg width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.5" viewBox="0 0 24 24">
                    <circle cx="12" cy="12" r="5" />
                    <line x1="12" y1="1" x2="12" y2="3" />
                    <line x1="12" y1="21" x2="12" y2="23" />
                    <line x1="4.22" y1="4.22" x2="5.64" y2="5.64" />
                    <line x1="18.36" y1="18.36" x2="19.78" y2="19.78" />
                    <line x1="1" y1="12" x2="3" y2="12" />
                    <line x1="21" y1="12" x2="23" y2="12" />
                    <line x1="4.22" y1="19.78" x2="5.64" y2="18.36" />
                    <line x1="18.36" y1="5.64" x2="19.78" y2="4.22" />
                </svg>
            ) : (
                <svg width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.5" viewBox="0 0 24 24">
                    <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" />
                </svg>
            )}
        </button>
    );
}

export default function Navbar({ onSearchToggle }) {
    const { t, language } = useLanguage();
    const { theme } = useTheme();
    const [scrolled, setScrolled] = useState(false);
    const [mobileOpen, setMobileOpen] = useState(false);
    const [cartOpen, setCartOpen] = useState(false);
    const [accountDropdown, setAccountDropdown] = useState(false);
    const { itemCount } = useCart();
    const { wishlistCount } = useWishlist();
    const { user, openAuthModal, logout, isAdmin } = useAuth();
    const location = useLocation();
    const navigate = useNavigate();
    const dropdownRef = useRef(null);

    useEffect(() => {
        setMobileOpen(false);
    }, [location]);

    useEffect(() => {
        const onScroll = () => setScrolled(window.scrollY > 40);
        window.addEventListener('scroll', onScroll);
        return () => window.removeEventListener('scroll', onScroll);
    }, []);

    useEffect(() => {
        document.body.style.overflow = mobileOpen ? 'hidden' : '';
        return () => { document.body.style.overflow = ''; };
    }, [mobileOpen]);

    // Close dropdown on click outside
    useEffect(() => {
        const handleClickOutside = (e) => {
            if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
                setAccountDropdown(false);
            }
        };
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    return (
        <>
            {/* Main Navbar */}
            <header
                className={`fixed left-0 right-0 z-50 transition-all duration-500 ${scrolled
                    ? 'backdrop-blur-md border-b'
                    : 'bg-transparent'
                    }`}
                style={{
                    ...(scrolled ? {
                        backgroundColor: 'var(--theme-navbar-bg)',
                        borderColor: 'var(--theme-border-light)',
                    } : {}),
                    top: (theme === 'light' && location.pathname === '/' ? '36px' : '0')
                }}
            >
                <nav className="max-w-[1440px] mx-auto px-6 md:px-10 h-16 md:h-20 flex items-center justify-between">
                    {/* Logo Lockup */}
                    <Link to="/" className={`flex items-center gap-2.5 ${language === 'ar' ? 'flex-row-reverse' : ''}`}>
                        <img
                            src={theme === 'light' ? 'https://res.cloudinary.com/duik3dpki/image/upload/v1774723623/2_20260305_013230_0001_1_asllpd.png' : 'https://res.cloudinary.com/duik3dpki/image/upload/v1772659441/153799-removebg-preview_rq7pz3.png'}
                            alt="EYEMOOD"
                            className="h-12 md:h-16 w-auto"
                        />
                        <div className={`flex flex-col ${language === 'ar' ? 'items-end' : 'items-start'}`} style={{ position: 'relative' }}>
                            <span
                                className="leading-none"
                                style={{
                                    fontFamily: language === 'ar' ? "'Tajawal', sans-serif" : "'Cormorant Garamond', serif",
                                    fontWeight: 700,
                                    fontSize: 'clamp(17px, 2.5vw, 22px)',
                                    letterSpacing: language === 'ar' ? '0' : '0.2em',
                                    color: theme === 'light' ? '#1A1814' : '#FFFFFF',
                                    direction: language === 'ar' ? 'rtl' : 'ltr',
                                }}
                            >
                                {language === 'ar' ? 'مزاج العين' : 'EYEMOOD'}
                            </span>
                            <span
                                className="leading-none"
                                style={{
                                    fontFamily: language === 'ar' ? "'Tajawal', sans-serif" : "'Dancing Script', cursive",
                                    fontWeight: language === 'ar' ? 400 : 500,
                                    fontSize: 'clamp(16px, 2vw, 22px)',
                                    color: '#C8A96E',
                                    direction: language === 'ar' ? 'rtl' : 'ltr',
                                    marginTop: '3px',
                                    paddingLeft: language === 'ar' ? '0' : '52%',
                                    paddingRight: language === 'ar' ? '30%' : '0',
                                }}
                            >
                                {language === 'ar' ? 'للبصريات' : 'Optical'}
                            </span>
                        </div>
                    </Link>

                    {/* Desktop Nav Links */}
                    <ul className="hidden md:flex items-center gap-8">
                        {navLinks.map((link) => (
                            <li key={link.path}>
                                <NavLink
                                    to={link.path}
                                    className={({ isActive }) =>
                                        `font-sans text-sm tracking-wider uppercase transition-colors duration-300 relative group ${isActive ? 'text-accent' : 'text-muted hover:text-off-white'
                                        }`
                                    }
                                >
                                    {t(link.labelKey)}
                                    <span className="absolute bottom-[-2px] left-0 w-0 h-px bg-accent transition-all duration-300 group-hover:w-full" />
                                </NavLink>
                            </li>
                        ))}
                    </ul>

                    {/* Right icons: Search | ThemeToggle | Wishlist | Cart | (mobile hamburger) */}
                    <div className="flex items-center gap-4 md:gap-5">
                        {/* Search */}
                        <button
                            onClick={onSearchToggle}
                            className="text-muted hover:text-off-white transition-colors duration-300"
                            aria-label="Search"
                        >
                            <svg width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.5" viewBox="0 0 24 24">
                                <circle cx="11" cy="11" r="8" />
                                <path d="m21 21-4.35-4.35" />
                            </svg>
                        </button>

                        {/* Theme Toggle */}
                        <ThemeToggle />

                        {/* Language Toggle */}
                        <LanguageToggle />

                        {/* Wishlist */}
                        <Link to="/shop" className="relative text-muted hover:text-off-white transition-colors duration-300" aria-label="Wishlist">
                            <svg width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.5" viewBox="0 0 24 24">
                                <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
                            </svg>
                            {wishlistCount > 0 && (
                                <span className="absolute -top-2 -right-2 bg-accent text-black text-[10px] font-mono w-4 h-4 rounded-full flex items-center justify-center font-bold">
                                    {wishlistCount}
                                </span>
                            )}
                        </Link>

                        {/* Cart */}
                        <button
                            onClick={() => setCartOpen(true)}
                            className="relative text-muted hover:text-off-white transition-colors duration-300"
                            aria-label="Cart"
                        >
                            <svg width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.5" viewBox="0 0 24 24">
                                <path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z" />
                                <line x1="3" y1="6" x2="21" y2="6" />
                                <path d="M16 10a4 4 0 0 1-8 0" />
                            </svg>
                            {itemCount > 0 && (
                                <span className="absolute -top-2 -right-2 bg-accent text-black text-[10px] font-mono w-4 h-4 rounded-full flex items-center justify-center font-bold">
                                    {itemCount > 9 ? '9+' : itemCount}
                                </span>
                            )}
                        </button>

                        {/* Account */}
                        <div className="relative" ref={dropdownRef}>
                            <button
                                onClick={() => {
                                    if (user) {
                                        setAccountDropdown(!accountDropdown);
                                    } else {
                                        openAuthModal('login');
                                    }
                                }}
                                className="text-muted hover:text-off-white transition-colors duration-300"
                                aria-label="Account"
                            >
                                {user ? (
                                    user.photoURL ? (
                                        <img src={user.photoURL} alt="" className="w-6 h-6 rounded-full object-cover border border-accent/30" />
                                    ) : (
                                        <div className="w-6 h-6 rounded-full bg-accent text-black flex items-center justify-center text-[10px] font-bold font-mono">
                                            {(user.displayName || user.email || 'U')[0].toUpperCase()}
                                        </div>
                                    )
                                ) : (
                                    <svg width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.5" viewBox="0 0 24 24">
                                        <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
                                        <circle cx="12" cy="7" r="4" />
                                    </svg>
                                )}
                            </button>

                            {/* Account Dropdown */}
                            {accountDropdown && user && (
                                <div
                                    className="absolute top-full mt-2 bg-[#111] border border-white/[0.06] shadow-2xl py-2 z-50"
                                    style={{
                                        [language === 'ar' ? 'left' : 'right']: 0,
                                        minWidth: '200px',
                                        borderRadius: '4px',
                                    }}
                                >
                                    <div className="px-4 py-3 border-b border-white/[0.06]">
                                        <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                                            <p className="font-sans text-sm text-off-white truncate">{user.displayName || user.email}</p>
                                            {isAdmin && <span style={{ fontSize: '8px', fontFamily: 'var(--font-mono)', padding: '1px 5px', background: 'rgba(201,169,110,0.15)', color: '#C9A96E', borderRadius: '3px', letterSpacing: '0.05em', textTransform: 'uppercase', fontWeight: 600 }}>Admin</span>}
                                        </div>
                                        <p className="font-mono text-[10px] text-muted/60 truncate">{user.email}</p>
                                    </div>
                                    {isAdmin && <button onClick={() => { setAccountDropdown(false); navigate('/admin'); }} className="w-full text-start px-4 py-2.5 font-mono text-xs tracking-wider text-accent hover:text-off-white hover:bg-white/[0.03] transition-colors" style={{ borderBottom: '1px solid rgba(255,255,255,0.04)' }}>◈ {t('admin.admin_panel')}</button>}
                                    <button onClick={() => { setAccountDropdown(false); navigate('/account'); }} className="w-full text-start px-4 py-2.5 font-mono text-xs tracking-wider text-muted hover:text-off-white hover:bg-white/[0.03] transition-colors">{t('auth.my_account')}</button>
                                    <button onClick={() => { setAccountDropdown(false); navigate('/account'); }} className="w-full text-start px-4 py-2.5 font-mono text-xs tracking-wider text-muted hover:text-off-white hover:bg-white/[0.03] transition-colors">{t('auth.my_orders')}</button>
                                    <button onClick={() => { setAccountDropdown(false); navigate('/account'); }} className="w-full text-start px-4 py-2.5 font-mono text-xs tracking-wider text-muted hover:text-off-white hover:bg-white/[0.03] transition-colors">{t('auth.wishlist_title')}</button>
                                    <div className="border-t border-white/[0.06] mt-1 pt-1">
                                        <button onClick={() => { setAccountDropdown(false); logout(); }} className="w-full text-start px-4 py-2.5 font-mono text-xs tracking-wider text-red-400/60 hover:text-red-400 hover:bg-white/[0.03] transition-colors">{t('auth.logout')}</button>
                                    </div>
                                </div>
                            )}
                        </div>

                        {/* Mobile Hamburger */}
                        <button
                            onClick={() => setMobileOpen(true)}
                            className="md:hidden text-muted hover:text-off-white transition-colors duration-300 flex flex-col gap-1.5 ml-1"
                            aria-label="Open menu"
                        >
                            <span className="block w-6 h-px bg-current" />
                            <span className="block w-4 h-px bg-current" />
                            <span className="block w-5 h-px bg-current" />
                        </button>
                    </div>
                </nav>
            </header>

            {/* Mobile Overlay Menu */}
            <div
                className={`fixed inset-0 z-[999] bg-black flex flex-col items-center justify-center transition-all duration-500 ${mobileOpen ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'
                    }`}
            >
                <button
                    onClick={() => setMobileOpen(false)}
                    className="absolute top-6 right-6 text-muted hover:text-off-white transition-colors duration-300"
                    aria-label="Close menu"
                >
                    <svg width="24" height="24" fill="none" stroke="currentColor" strokeWidth="1.5" viewBox="0 0 24 24">
                        <line x1="18" y1="6" x2="6" y2="18" />
                        <line x1="6" y1="6" x2="18" y2="18" />
                    </svg>
                </button>

                {/* Language Toggle inside mobile menu */}
                <div className={`absolute top-6 ${language === 'ar' ? 'right-6' : 'left-6'} rtl-flip`}>
                    <LanguageToggle />
                </div>

                <Link to="/" className="font-serif text-2xl tracking-[0.2em] text-off-white mb-12 font-light">
                    EYEMOOD
                </Link>

                <nav className="flex flex-col items-center gap-8">
                    {navLinks.map((link, i) => (
                        <NavLink
                            key={link.path}
                            to={link.path}
                            className={({ isActive }) =>
                                `font-serif text-5xl font-light tracking-tight transition-colors duration-300 ${isActive ? 'text-accent' : 'text-off-white hover:text-accent'
                                }`
                            }
                            style={{
                                transitionDelay: `${i * 80}ms`,
                                opacity: mobileOpen ? 1 : 0,
                                transform: mobileOpen ? 'translateY(0)' : 'translateY(20px)',
                                transition: 'opacity 0.5s ease, transform 0.5s ease',
                            }}
                        >
                            {t(link.labelKey)}
                        </NavLink>
                    ))}
                </nav>

                <div className="absolute bottom-10 flex gap-6 text-muted">
                    <a href="#" className="hover:text-off-white transition-colors duration-300 text-sm tracking-widest uppercase">Instagram</a>
                    <a href="#" className="hover:text-off-white transition-colors duration-300 text-sm tracking-widest uppercase">Pinterest</a>
                </div>
            </div>

            {/* Cart Drawer */}
            <CartDrawer open={cartOpen} onClose={() => setCartOpen(false)} />
        </>
    );
}
