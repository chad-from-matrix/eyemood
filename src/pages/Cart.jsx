import { Link } from 'react-router-dom';
import { useState } from 'react';
import { useCart } from '../context/CartContext';
import { useLanguage } from '../context/LanguageContext';
import { validatePromoCode, incrementPromoUsage } from '../admin/adminUtils';

export default function Cart() {
    const { cart, removeItem, updateQuantity, clearCart, subtotal } = useCart();
    const { t, language } = useLanguage();

    const [promoCode, setPromoCode] = useState('');
    const [promoError, setPromoError] = useState('');
    const [appliedPromo, setAppliedPromo] = useState(null); // { promo, discount }
    const [promoLoading, setPromoLoading] = useState(false);

    const shipping = subtotal > 0 ? (subtotal >= 400 ? 0 : 15) : 0;
    const discount = appliedPromo?.discount || 0;
    const total = subtotal + shipping - discount;

    const handleApplyPromo = async (e) => {
        e.preventDefault();
        if (!promoCode.trim()) return;
        setPromoLoading(true);
        setPromoError('');
        try {
            const result = await validatePromoCode(promoCode, subtotal);
            if (result.valid) {
                setAppliedPromo(result);
                setPromoError('');
            } else {
                setPromoError(result.error);
                setAppliedPromo(null);
            }
        } catch {
            setPromoError('Failed to validate code');
        }
        setPromoLoading(false);
    };

    const removePromo = () => {
        setAppliedPromo(null);
        setPromoCode('');
        setPromoError('');
    };

    return (
        <main className="min-h-screen pt-20 md:pt-24">
            {/* Page header */}
            <div className="max-w-[1440px] mx-auto px-6 md:px-10 py-12 border-b border-white/[0.06]">
                <p className="font-mono text-[10px] tracking-[0.3em] uppercase text-accent mb-2">{t('cart.your_selection')}</p>
                <h1 className="font-serif text-display-sm text-off-white">{t('cart.shopping_cart')}</h1>
                {cart.length > 0 && (
                    <p className="font-sans text-sm text-muted mt-2">{cart.length} {cart.length === 1 ? t('cart.item') : t('cart.items')}</p>
                )}
            </div>

            {cart.length === 0 ? (
                <div className="max-w-[1440px] mx-auto px-6 md:px-10 py-32 flex flex-col items-center text-center">
                    <svg width="48" height="48" fill="none" stroke="currentColor" strokeWidth="0.8" viewBox="0 0 24 24" className="text-muted mb-6">
                        <path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z" />
                        <line x1="3" y1="6" x2="21" y2="6" />
                        <path d="M16 10a4 4 0 0 1-8 0" />
                    </svg>
                    <p className="font-serif text-3xl text-muted mb-3">{t('cart.bag_empty')}</p>
                    <p className="font-sans text-sm text-muted/60 mb-8">{t('cart.discover_frames')}</p>
                    <Link to="/eyeglasses" className="font-mono text-xs tracking-widest uppercase text-accent border border-accent/30 px-8 py-4 hover:bg-accent hover:text-black transition-all duration-300">
                        {t('cart.explore_collection')}
                    </Link>
                </div>
            ) : (
                <div className="max-w-[1440px] mx-auto px-6 md:px-10 py-10">
                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-10 lg:gap-16 items-start">
                        {/* Line Items */}
                        <div className="lg:col-span-2 space-y-0">
                            <div className={`hidden md:grid grid-cols-[1fr_auto_auto_auto] gap-4 pb-3 border-b border-white/[0.06] font-mono text-[10px] tracking-widest uppercase text-muted ${language === 'ar' ? 'rtl-text-right text-right' : ''}`}>
                                <span>{t('cart.product')}</span>
                                <span className={language === 'ar' ? 'text-left px-5' : 'text-right'}>{t('cart.price')}</span>
                                <span className="text-center">{t('cart.qty')}</span>
                                <span className={language === 'ar' ? 'text-left' : 'text-right'}>{t('cart.total')}</span>
                            </div>

                            {cart.map((item) => (
                                <div key={`${item.id}-${item.color}`} className="grid grid-cols-1 md:grid-cols-[1fr_auto_auto_auto] gap-4 items-center py-6 border-b border-white/[0.06]">
                                    {/* Product info */}
                                    <div className="flex gap-4 items-start">
                                        <Link to={`/product/${item.id}`}>
                                            <img
                                                src={item.images[0]}
                                                alt={item.name}
                                                className="w-20 h-16 md:w-24 md:h-18 object-cover bg-surface flex-shrink-0"
                                            />
                                        </Link>
                                        <div>
                                            <p className="font-mono text-[10px] tracking-widest text-muted uppercase mb-1">{item.gender || item.category}</p>
                                            <Link to={`/product/${item.id}`} className="font-serif text-lg text-off-white hover:text-accent transition-colors duration-300 leading-tight block mb-1">
                                                {item.name}
                                            </Link>
                                            {item.color && (
                                                <div className="flex items-center gap-1.5">
                                                    <span className="w-2.5 h-2.5 rounded-full border border-white/20" style={{ backgroundColor: item.color }} />
                                                    <span className="font-mono text-[9px] text-muted/60">{item.color}</span>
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
                                            <button
                                                onClick={() => removeItem(item.id, item.color)}
                                                className="font-mono text-[10px] tracking-widest uppercase text-muted hover:text-red-400 transition-colors duration-300 mt-2 block"
                                            >
                                                {t('cart.remove')}
                                            </button>
                                        </div>
                                    </div>

                                    {/* Price */}
                                    <p className={`font-mono text-sm text-muted hidden md:block px-5`}>
                                        {language === 'ar' ? `ر.س ${item.price}` : `$${item.price}`}
                                    </p>

                                    {/* Quantity */}
                                    <div className="flex items-center border border-white/[0.08] justify-self-start md:justify-center">
                                        <button
                                            onClick={() => updateQuantity(item.id, item.color, item.quantity - 1)}
                                            className={`w-9 h-9 flex items-center justify-center text-muted hover:text-off-white transition-colors duration-300 border-white/[0.08] ${language === 'ar' ? 'border-l' : 'border-r'}`}
                                        >
                                            −
                                        </button>
                                        <span className="w-9 text-center font-mono text-sm text-off-white">{item.quantity}</span>
                                        <button
                                            onClick={() => updateQuantity(item.id, item.color, item.quantity + 1)}
                                            className={`w-9 h-9 flex items-center justify-center text-muted hover:text-off-white transition-colors duration-300 border-white/[0.08] ${language === 'ar' ? 'border-r' : 'border-l'}`}
                                        >
                                            +
                                        </button>
                                    </div>

                                    {/* Line total */}
                                    <p className={`font-mono text-sm text-accent hidden md:block ${language === 'ar' ? 'text-left' : 'text-right'}`}>
                                        {language === 'ar' ? `ر.س ${(item.price * item.quantity).toFixed(2)}` : `$${(item.price * item.quantity).toFixed(2)}`}
                                    </p>
                                </div>
                            ))}

                            <div className="pt-4 flex items-center justify-between">
                                <Link to="/eyeglasses" className="font-mono text-xs tracking-widest uppercase text-muted hover:text-off-white transition-colors duration-300 flex items-center gap-2">
                                    <span className="rtl-flip">←</span> {t('cart.continue_shopping')}
                                </Link>
                                <button
                                    onClick={clearCart}
                                    className="font-mono text-xs tracking-widest uppercase text-muted hover:text-red-400 transition-colors duration-300"
                                >
                                    {t('cart.clear_cart')}
                                </button>
                            </div>
                        </div>

                        {/* Order Summary */}
                        <div className="bg-surface border border-white/[0.06] p-6 space-y-4">
                            <h2 className="font-serif text-xl text-off-white border-b border-white/[0.06] pb-4">{t('cart.order_summary')}</h2>

                            <div className="space-y-3">
                                <div className="flex justify-between font-sans text-sm text-muted">
                                    <span>{t('cart.subtotal')} ({cart.reduce((s, i) => s + i.quantity, 0)} {t('cart.items')})</span>
                                    <span>{language === 'ar' ? `ر.س ${subtotal.toFixed(2)}` : `$${subtotal.toFixed(2)}`}</span>
                                </div>
                                <div className="flex justify-between font-sans text-sm text-muted">
                                    <span>{t('cart.shipping')}</span>
                                    <span>{shipping === 0 ? t('cart.free') : (language === 'ar' ? `ر.س ${shipping.toFixed(2)}` : `$${shipping.toFixed(2)}`)}</span>
                                </div>
                                {shipping > 0 && (
                                    <p className="font-mono text-[10px] text-muted/60">
                                        {language === 'ar' ? `${t('cart.add_more_shipping')} ر.س ${(400 - subtotal).toFixed(2)}` : `Add $${(400 - subtotal).toFixed(2)} more for free shipping`}
                                    </p>
                                )}
                                {appliedPromo && (
                                    <div className="flex justify-between font-sans text-sm">
                                        <span className="text-green-400 flex items-center gap-1">
                                            {t('promo.discount')} ({appliedPromo.promo.code})
                                            <button onClick={removePromo} className="text-red-400/50 hover:text-red-400 text-[10px] ml-1">×</button>
                                        </span>
                                        <span className="text-green-400">-{language === 'ar' ? `ر.س ${discount.toFixed(2)}` : `$${discount.toFixed(2)}`}</span>
                                    </div>
                                )}
                                <div className="flex justify-between font-sans text-sm text-muted">
                                    <span>{t('cart.tax_est')}</span>
                                    <span>{t('cart.calculated_checkout')}</span>
                                </div>
                            </div>

                            <div className="border-t border-white/[0.06] pt-4 flex justify-between items-baseline">
                                <span className="font-serif text-xl text-off-white">{t('cart.total')}</span>
                                <span className="font-mono text-2xl text-accent">{language === 'ar' ? `ر.س ${total.toFixed(2)}` : `$${total.toFixed(2)}`}</span>
                            </div>

                            <button className="w-full bg-accent text-black font-mono text-xs tracking-[0.2em] uppercase py-4 hover:bg-accent-dark transition-colors duration-400 mt-2">
                                {t('cart.checkout')}
                            </button>

                            <div className="flex items-center justify-center gap-3 pt-2">
                                <span className="font-mono text-[9px] tracking-wider text-muted/40">{t('cart.secure_checkout')}</span>
                            </div>

                            {/* Promo code */}
                            <div className="pt-4 border-t border-white/[0.06]">
                                <p className="font-mono text-[10px] tracking-widest uppercase text-muted mb-3">{t('cart.promo_code')}</p>
                                <form className="flex gap-0" onSubmit={handleApplyPromo}>
                                    <input
                                        type="text"
                                        value={promoCode}
                                        onChange={e => setPromoCode(e.target.value)}
                                        placeholder={t('promo.placeholder')}
                                        className="flex-1 bg-surface-2 border border-white/[0.08] text-off-white font-mono text-xs px-3 py-2.5 outline-none focus:border-accent/50 transition-colors duration-300 placeholder-muted/30"
                                        style={{ textTransform: 'uppercase' }}
                                        disabled={!!appliedPromo}
                                    />
                                    <button
                                        type="submit"
                                        disabled={promoLoading || !!appliedPromo}
                                        className={`bg-surface-2 border border-white/[0.08] font-mono text-xs tracking-widest uppercase text-muted px-3 hover:text-off-white transition-colors duration-300 ${language === 'ar' ? 'border-r-0' : 'border-l-0'}`}
                                    >
                                        {promoLoading ? '...' : t('promo.apply')}
                                    </button>
                                </form>
                                {promoError && <p className="font-mono text-[10px] text-red-400 mt-2">{promoError}</p>}
                                {appliedPromo && <p className="font-mono text-[10px] text-green-400 mt-2">✓ {appliedPromo.promo.code} — {appliedPromo.promo.discountType === 'percentage' ? `${appliedPromo.promo.discountValue}% off` : `SAR ${appliedPromo.promo.discountValue} off`}</p>}
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </main>
    );
}
