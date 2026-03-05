import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { useLanguage } from '../context/LanguageContext';

export default function CartDrawer({ open, onClose }) {
    const { cart, removeItem, updateQuantity, subtotal, clearCart } = useCart();
    const { t, language } = useLanguage();

    useEffect(() => {
        if (open) document.body.style.overflow = 'hidden';
        else document.body.style.overflow = '';
        return () => { document.body.style.overflow = ''; };
    }, [open]);

    const shipping = subtotal > 0 ? (subtotal >= 400 ? 0 : 15) : 0;

    return (
        <>
            {/* Backdrop */}
            <div
                className={`always-dark-overlay fixed inset-0 z-[200] backdrop-blur-sm transition-opacity duration-400 ${open ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'
                    }`}
                onClick={onClose}
            />

            {/* Drawer */}
            <div
                className={`fixed top-0 ${language === 'ar' ? 'left-0 border-r translate-x-[-100%]' : 'right-0 border-l translate-x-[100%]'} h-full w-full max-w-[440px] z-[201] bg-surface flex flex-col border-white/[0.06] transition-transform duration-400 ease-out ${open ? 'translate-x-[0!important]' : ''
                    }`}
            >
                {/* Header */}
                <div className="flex items-center justify-between px-6 py-5 border-b border-white/[0.06]">
                    <div>
                        <h2 className="font-serif text-xl text-off-white">{t('cart.your_cart')}</h2>
                        <p className="font-mono text-xs text-muted mt-0.5">{cart.length} {cart.length === 1 ? t('cart.item') : t('cart.items')}</p>
                    </div>
                    <button
                        onClick={onClose}
                        className="text-muted hover:text-off-white transition-colors duration-300"
                        aria-label="Close cart"
                    >
                        <svg width="22" height="22" fill="none" stroke="currentColor" strokeWidth="1.5" viewBox="0 0 24 24">
                            <line x1="18" y1="6" x2="6" y2="18" />
                            <line x1="6" y1="6" x2="18" y2="18" />
                        </svg>
                    </button>
                </div>

                {/* Items */}
                <div className="flex-1 overflow-y-auto px-6 py-4 space-y-6">
                    {cart.length === 0 ? (
                        <div className="flex flex-col items-center justify-center h-full text-center py-20">
                            <svg width="40" height="40" fill="none" stroke="currentColor" strokeWidth="1" viewBox="0 0 24 24" className="text-muted mb-4">
                                <path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z" />
                                <line x1="3" y1="6" x2="21" y2="6" />
                                <path d="M16 10a4 4 0 0 1-8 0" />
                            </svg>
                            <p className="font-serif text-xl text-muted mb-2">{t('cart.bag_empty')}</p>
                            <p className="font-sans text-sm text-muted/60 mb-6">{t('cart.explore_collection_desc')}</p>
                            <button onClick={onClose} className="font-mono text-xs tracking-widest uppercase text-accent border border-accent/30 px-6 py-2.5 hover:bg-accent hover:text-black transition-all duration-300">
                                {t('cart.continue_shopping')}
                            </button>
                        </div>
                    ) : (
                        cart.map((item) => (
                            <div key={`${item.id}-${item.color}`} className="flex gap-4 pb-6 border-b border-white/[0.06] last:border-0">
                                <Link to={`/product/${item.id}`} onClick={onClose} className="shrink-0">
                                    <img
                                        src={item.images[0]}
                                        alt={item.name}
                                        className="w-20 h-16 object-cover bg-surface-2"
                                    />
                                </Link>
                                <div className="flex-1 min-w-0">
                                    <div className="flex items-start justify-between gap-2">
                                        <div>
                                            <p className="font-mono text-[10px] tracking-widest text-muted uppercase mb-1">{item.gender || item.category}</p>
                                            <Link to={`/product/${item.id}`} onClick={onClose} className="font-serif text-base text-off-white hover:text-accent transition-colors duration-300 leading-tight">
                                                {item.name}
                                            </Link>
                                            {item.color && (
                                                <div className="flex items-center gap-1.5 mt-1">
                                                    <span className="w-2.5 h-2.5 rounded-full border border-white/20" style={{ backgroundColor: item.color }} />
                                                </div>
                                            )}
                                            {item.lensData && (
                                                <p className="font-mono text-[9px] text-muted/60 mt-1 leading-relaxed">
                                                    {item.lensData.lensPackage || item.lensData.powerTypeLabel}
                                                    {item.lensData.prescription && item.lensData.prescription.leftSph != null && (
                                                        <> | SPH: {typeof item.lensData.prescription.leftSph === 'number' ? item.lensData.prescription.leftSph.toFixed(2) : '—'} / {typeof item.lensData.prescription.rightSph === 'number' ? item.lensData.prescription.rightSph.toFixed(2) : '—'}</>
                                                    )}
                                                    {item.lensData.prescription && item.lensData.prescription.leftCyl != null && (
                                                        <> | CYL: {typeof item.lensData.prescription.leftCyl === 'number' ? item.lensData.prescription.leftCyl.toFixed(2) : '—'} / {typeof item.lensData.prescription.rightCyl === 'number' ? item.lensData.prescription.rightCyl.toFixed(2) : '—'}</>
                                                    )}
                                                    {item.lensData.prescription && item.lensData.prescription.leftAxis && (
                                                        <> | Axis: {item.lensData.prescription.leftAxis} / {item.lensData.prescription.rightAxis}</>
                                                    )}
                                                </p>
                                            )}
                                        </div>
                                        <p className="font-mono text-sm text-accent shrink-0">{language === 'ar' ? `ر.س ${item.price}` : `$${item.price}`}</p>
                                    </div>

                                    {/* Quantity controls */}
                                    <div className="flex items-center justify-between mt-3">
                                        <div className="flex items-center border border-white/[0.08]">
                                            <button
                                                onClick={() => updateQuantity(item.id, item.color, item.quantity - 1)}
                                                className={`w-8 h-8 flex items-center justify-center text-muted hover:text-off-white transition-colors duration-300 text-lg border-white/[0.08] ${language === 'ar' ? 'border-l' : 'border-r'}`}
                                                aria-label="Decrease quantity"
                                            >
                                                −
                                            </button>
                                            <span className="w-8 text-center font-mono text-sm text-off-white">{item.quantity}</span>
                                            <button
                                                onClick={() => updateQuantity(item.id, item.color, item.quantity + 1)}
                                                className={`w-8 h-8 flex items-center justify-center text-muted hover:text-off-white transition-colors duration-300 text-lg border-white/[0.08] ${language === 'ar' ? 'border-r' : 'border-l'}`}
                                                aria-label="Increase quantity"
                                            >
                                                +
                                            </button>
                                        </div>
                                        <button
                                            onClick={() => removeItem(item.id, item.color)}
                                            className="font-mono text-[10px] tracking-widest uppercase text-muted hover:text-red-400 transition-colors duration-300"
                                            aria-label="Remove item"
                                        >
                                            {t('cart.remove')}
                                        </button>
                                    </div>
                                </div>
                            </div>
                        ))
                    )}
                </div>

                {/* Footer summary */}
                {cart.length > 0 && (
                    <div className="px-6 py-6 border-t border-white/[0.06] space-y-4">
                        <div className="space-y-2">
                            <div className="flex justify-between font-sans text-sm text-muted">
                                <span>{t('cart.subtotal')}</span>
                                <span>{language === 'ar' ? `ر.س ${subtotal.toFixed(2)}` : `$${subtotal.toFixed(2)}`}</span>
                            </div>
                            <div className="flex justify-between font-sans text-sm text-muted">
                                <span>{t('cart.shipping')}</span>
                                <span>{shipping === 0 ? t('cart.free') : (language === 'ar' ? `ر.س ${shipping.toFixed(2)}` : `$${shipping.toFixed(2)}`)}</span>
                            </div>
                            {shipping === 15 && (
                                <p className="font-mono text-[10px] text-muted/60">{t('cart.free_shipping_over')}</p>
                            )}
                            <div className="flex justify-between font-serif text-xl text-off-white pt-2 border-t border-white/[0.06]">
                                <span>{t('cart.total')}</span>
                                <span className="text-accent">{language === 'ar' ? `ر.س ${(subtotal + shipping).toFixed(2)}` : `$${(subtotal + shipping).toFixed(2)}`}</span>
                            </div>
                        </div>

                        <Link
                            to="/cart"
                            onClick={onClose}
                            className="block w-full bg-accent text-black font-mono text-xs tracking-widest uppercase py-4 text-center hover:bg-accent-dark transition-colors duration-300"
                        >
                            {t('cart.checkout')}
                        </Link>
                        <button
                            onClick={clearCart}
                            className="w-full text-center font-mono text-[10px] tracking-widest uppercase text-muted hover:text-off-white transition-colors duration-300 py-1"
                        >
                            {t('cart.clear_cart')}
                        </button>
                    </div>
                )}
            </div>
        </>
    );
}
