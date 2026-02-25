import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { useWishlist } from '../context/WishlistContext';

export default function ProductCard({ product, onQuickView }) {
    const [imgIndex, setImgIndex] = useState(0);
    const { addItem } = useCart();
    const { toggleWishlist, isWishlisted } = useWishlist();
    const wishlisted = isWishlisted(product.id);

    const handleAddToCart = (e) => {
        e.preventDefault();
        e.stopPropagation();
        addItem({ ...product, color: product.colors[0] });
    };

    const handleWishlist = (e) => {
        e.preventDefault();
        e.stopPropagation();
        toggleWishlist(product);
    };

    return (
        <div className="product-card group relative bg-surface border border-white/[0.05] overflow-hidden">
            {/* Image area */}
            <Link to={`/product/${product.id}`} className="block relative overflow-hidden aspect-[4/3]">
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
                <div className="absolute top-3 left-3 flex flex-col gap-1.5">
                    {product.isNew && (
                        <span className="font-mono text-[10px] tracking-widest uppercase bg-accent text-black px-2 py-0.5">
                            New
                        </span>
                    )}
                    {product.originalPrice && (
                        <span className="font-mono text-[10px] tracking-widest uppercase bg-surface/90 text-off-white px-2 py-0.5">
                            Sale
                        </span>
                    )}
                    {!product.inStock && (
                        <span className="font-mono text-[10px] tracking-widest uppercase bg-surface/90 text-muted px-2 py-0.5">
                            Sold Out
                        </span>
                    )}
                </div>

                {/* Wishlist button */}
                <button
                    onClick={handleWishlist}
                    className="absolute top-3 right-3 w-8 h-8 flex items-center justify-center bg-black/60 backdrop-blur-sm text-off-white hover:text-accent transition-colors duration-300"
                    aria-label="Toggle wishlist"
                >
                    <svg width="16" height="16" fill={wishlisted ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="1.5" viewBox="0 0 24 24" className={wishlisted ? 'text-accent' : ''}>
                        <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
                    </svg>
                </button>

                {/* Quick View overlay */}
                <div className="quick-view-overlay absolute inset-x-0 bottom-0 flex items-center justify-center pb-4">
                    <button
                        onClick={(e) => { e.preventDefault(); onQuickView && onQuickView(product); }}
                        className="font-mono text-xs tracking-widest uppercase bg-black/80 backdrop-blur-sm text-off-white px-4 py-2 hover:bg-accent hover:text-black transition-all duration-300"
                    >
                        Quick View
                    </button>
                </div>
            </Link>

            {/* Info */}
            <div className="p-4">
                <div className="flex items-start justify-between gap-2 mb-2">
                    <div>
                        <p className="font-mono text-[10px] tracking-widest uppercase text-muted mb-1">
                            {product.category} · {product.frameShape}
                        </p>
                        <Link
                            to={`/product/${product.id}`}
                            className="font-serif text-lg text-off-white hover:text-accent transition-colors duration-300 leading-tight"
                        >
                            {product.name}
                        </Link>
                    </div>
                    <div className="text-right shrink-0">
                        <p className="font-mono text-sm text-accent">${product.price}</p>
                        {product.originalPrice && (
                            <p className="font-mono text-xs text-muted line-through">${product.originalPrice}</p>
                        )}
                    </div>
                </div>

                {/* Color swatches */}
                <div className="flex gap-1.5 mt-3">
                    {product.colors.map((color) => (
                        <span
                            key={color}
                            className="w-3 h-3 rounded-full border border-white/20"
                            style={{ backgroundColor: color }}
                        />
                    ))}
                </div>

                {/* Add to cart */}
                {product.inStock ? (
                    <button
                        onClick={handleAddToCart}
                        className="w-full mt-4 py-2.5 border border-white/[0.08] font-mono text-xs tracking-widest uppercase text-muted hover:border-accent hover:text-accent transition-all duration-300"
                    >
                        Add to Cart
                    </button>
                ) : (
                    <button
                        disabled
                        className="w-full mt-4 py-2.5 border border-white/[0.04] font-mono text-xs tracking-widest uppercase text-muted/30 cursor-not-allowed"
                    >
                        Sold Out
                    </button>
                )}
            </div>
        </div>
    );
}
