import { useState, useEffect } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { useWishlist } from '../context/WishlistContext';
import { useTheme } from '../context/ThemeContext';
import CartDrawer from './CartDrawer';

const navLinks = [
    { path: '/shop', label: 'Shop' },
    { path: '/shop?collection=new', label: 'Collections' },
    { path: '/about', label: 'About' },
];

// Pill-shaped theme toggle — 52×28px, moon in dark / sun in light
function ThemeToggle() {
    const { theme, toggleTheme } = useTheme();
    const isLight = theme === 'light';

    return (
        <button
            onClick={toggleTheme}
            className="theme-pill focus:outline-none"
            aria-label={`Switch to ${isLight ? 'dark' : 'light'} mode`}
            title={`Switch to ${isLight ? 'dark' : 'light'} mode`}
        >
            {/* Track */}
            <span
                className="theme-pill-track"
                style={{ background: isLight ? '#E8E4DC' : '#2A2A26' }}
            />
            {/* Sliding circle */}
            <span
                className="theme-pill-circle"
                style={{
                    left: isLight ? '28px' : '4px',
                    background: isLight ? '#B8922A' : '#C8A96E',
                }}
            >
                {isLight ? (
                    /* Sun icon */
                    <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="#FAF8F4" strokeWidth="2.5" strokeLinecap="round">
                        <circle cx="12" cy="12" r="4" fill="#FAF8F4" stroke="none" />
                        <line x1="12" y1="2" x2="12" y2="5" />
                        <line x1="12" y1="19" x2="12" y2="22" />
                        <line x1="4.22" y1="4.22" x2="6.34" y2="6.34" />
                        <line x1="17.66" y1="17.66" x2="19.78" y2="19.78" />
                        <line x1="2" y1="12" x2="5" y2="12" />
                        <line x1="19" y1="12" x2="22" y2="12" />
                        <line x1="4.22" y1="19.78" x2="6.34" y2="17.66" />
                        <line x1="17.66" y1="6.34" x2="19.78" y2="4.22" />
                    </svg>
                ) : (
                    /* Crescent moon icon */
                    <svg width="10" height="10" viewBox="0 0 24 24" fill="#0C0C0B">
                        <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" />
                    </svg>
                )}
            </span>
        </button>
    );
}

export default function Navbar({ onSearchToggle }) {
    const [scrolled, setScrolled] = useState(false);
    const [mobileOpen, setMobileOpen] = useState(false);
    const [cartOpen, setCartOpen] = useState(false);
    const { itemCount } = useCart();
    const { wishlistCount } = useWishlist();
    const location = useLocation();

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

    return (
        <>
            {/* Main Navbar */}
            <header
                className={`fixed top-0 left-0 right-0 z-50 transition-all duration-500 ${scrolled
                        ? 'backdrop-blur-md border-b'
                        : 'bg-transparent'
                    }`}
                style={scrolled ? {
                    backgroundColor: 'var(--theme-navbar-bg)',
                    borderColor: 'var(--theme-border-light)',
                } : {}}
            >
                <nav className="max-w-[1440px] mx-auto px-6 md:px-10 h-16 md:h-20 flex items-center justify-between">
                    {/* Logo */}
                    <Link to="/" className="font-serif text-xl md:text-2xl tracking-[0.2em] text-off-white font-light">
                        EYEMOOD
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
                                    {link.label}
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

                        {/* Theme Toggle Pill */}
                        <ThemeToggle />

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

                {/* Theme toggle inside mobile menu */}
                <div className="absolute top-6 left-6">
                    <ThemeToggle />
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
                            {link.label}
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
