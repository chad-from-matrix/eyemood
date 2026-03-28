import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useWishlist } from '../context/WishlistContext';
import { useLanguage } from '../context/LanguageContext';
import { useCartPopup } from '../context/CartPopupContext';

export default function ProductCard({ product, onQuickView, compact }) {
    const { t, language } = useLanguage();
    const [imgIndex, setImgIndex] = useState(0);
    const { openLensModal } = useCartPopup();
    const { toggleWishlist, isWishlisted } = useWishlist();
    const wishlisted = isWishlisted(product.id);

    const handleAddToCart = (e) => {
        e.preventDefault();
        e.stopPropagation();
        openLensModal({ ...product, color: product.colors?.[0] || '#000000' });
    };

    const handleWishlist = (e) => {
        e.preventDefault();
        e.stopPropagation();
        toggleWishlist(product);
    };

    return (
        <div className="product-card group relative bg-surface border border-white/[0.05] overflow-hidden">
            {/* Image area */}
            <Link to={`/product/${product.id}`} className={`block relative overflow-hidden ${compact ? 'aspect-[4/3] md:aspect-[4/3]' : 'aspect-[4/3]'}`}>
                <img
                    src={product.images[0]}
                    alt={product.name}
                    className={`absolute inset-0 w-full h-full object-cover transition-opacity duration-700 ${imgIndex === 0 ? 'opacity-100' : 'opacity-0'
                        }`}
                    onMouseEnter={() => setImgIndex(1)}
                    onMouseLeave={() => setImgIndex(0)}
                />
                <img
                    src={product.images[1]}
                    alt={`${product.name} alternate`}
                    className={`absolute inset-0 w-full h-full object-cover transition-opacity duration-700 ${imgIndex === 1 ? 'opacity-100' : 'opacity-0'
                        }`}
                    onMouseEnter={() => setImgIndex(1)}
                    onMouseLeave={() => setImgIndex(0)}
                />

                {/* Badges */}
                <div className={`absolute top-2 md:top-3 flex flex-col gap-1 md:gap-1.5 ${language === 'ar' ? 'right-2 md:right-3' : 'left-2 md:left-3'}`}>
                    {product.isNew && (
                        <span className="font-mono text-[8px] md:text-[10px] tracking-widest uppercase bg-accent text-black px-1.5 md:px-2 py-0.5">
                            {language === 'ar' ? 'جديد' : 'New'}
                        </span>
                    )}
                    {product.originalPrice && (
                        <span className="font-mono text-[8px] md:text-[10px] tracking-widest uppercase bg-surface/90 text-off-white px-1.5 md:px-2 py-0.5">
                            {language === 'ar' ? 'تخفيض' : 'Sale'}
                        </span>
                    )}
                    {!product.inStock && (
                        <span className="font-mono text-[8px] md:text-[10px] tracking-widest uppercase bg-surface/90 text-muted px-1.5 md:px-2 py-0.5">
                            {t('product.sold_out')}
                        </span>
                    )}
                </div>

                {/* Wishlist button */}
                <button
                    onClick={handleWishlist}
                    className={`absolute top-2 md:top-3 w-7 h-7 md:w-8 md:h-8 flex items-center justify-center bg-black/60 backdrop-blur-sm text-off-white hover:text-accent transition-colors duration-300 ${language === 'ar' ? 'left-2 md:left-3' : 'right-2 md:right-3'}`}
                    aria-label="Toggle wishlist"
                >
                    <svg width="14" height="14" className="md:w-4 md:h-4" fill={wishlisted ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="1.5" viewBox="0 0 24 24">
                        <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
                    </svg>
                </button>

                {/* Quick View overlay — hidden on mobile */}
                <div className="quick-view-overlay absolute inset-x-0 bottom-0 hidden md:flex items-center justify-center pb-4">
                    <button
                        onClick={(e) => { e.preventDefault(); onQuickView && onQuickView(product); }}
                        className="font-mono text-xs tracking-widest uppercase bg-black/80 backdrop-blur-sm text-off-white px-4 py-2 hover:bg-accent hover:text-black transition-all duration-300"
                    >
                        {t('product.quick_view')}
                    </button>
                </div>
            </Link>

            {/* Info */}
            <div className="p-2.5 md:p-4">
                <div className="flex items-start justify-between gap-1 md:gap-2 mb-1 md:mb-2">
                    <div className="min-w-0">
                        <p className="font-mono text-[8px] md:text-[10px] tracking-widest uppercase text-muted mb-0.5 md:mb-1 truncate">
                            {product.gender} · {product.frameShape}
                        </p>
                        <Link
                            to={`/product/${product.id}`}
                            className="font-serif text-sm md:text-lg text-off-white hover:text-accent transition-colors duration-300 leading-tight line-clamp-1"
                        >
                            {product.name}
                        </Link>
                    </div>
                    <div className="text-right shrink-0">
                        <p className="font-mono text-xs md:text-sm text-accent">
                            {language === 'ar' ? `ر.س ${product.price}` : `$${product.price}`}
                        </p>
                        {product.originalPrice && (
                            <p className="font-mono text-[10px] md:text-xs text-muted line-through">
                                {language === 'ar' ? `ر.س ${product.originalPrice}` : `$${product.originalPrice}`}
                            </p>
                        )}
                    </div>
                </div>

                {/* Color swatches — hidden on mobile compact */}
                <div className="hidden md:flex gap-1.5 mt-3">
                    {(product.colors || []).map((color) => (
                        <span
                            key={color}
                            className="w-3 h-3 rounded-full border border-white/20"
                            style={{ backgroundColor: color }}
                        />
                    ))}
                </div>

                {/* Add to cart — smaller on mobile */}
                {product.inStock ? (
                    <button
                        onClick={handleAddToCart}
                        className="w-full mt-2 md:mt-4 py-2 md:py-2.5 border border-white/[0.08] font-mono text-[10px] md:text-xs tracking-widest uppercase text-muted hover:border-accent hover:text-accent transition-all duration-300 min-h-[44px]"
                    >
                        {t('product.add_to_cart')}
                    </button>
                ) : (
                    <button
                        disabled
                        className="w-full mt-2 md:mt-4 py-2 md:py-2.5 border border-white/[0.04] font-mono text-[10px] md:text-xs tracking-widest uppercase text-muted/30 cursor-not-allowed min-h-[44px]"
                    >
                        {t('product.sold_out')}
                    </button>
                )}
            </div>
        </div>
    );
}
