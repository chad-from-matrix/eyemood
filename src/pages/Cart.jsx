import { Link } from 'react-router-dom';
import { useCart } from '../context/CartContext';

export default function Cart() {
    const { cart, removeItem, updateQuantity, clearCart, subtotal } = useCart();
    const shipping = subtotal > 0 ? (subtotal >= 400 ? 0 : 15) : 0;
    const total = subtotal + shipping;

    return (
        <main className="min-h-screen pt-20 md:pt-24">
            {/* Page header */}
            <div className="max-w-[1440px] mx-auto px-6 md:px-10 py-12 border-b border-white/[0.06]">
                <p className="font-mono text-[10px] tracking-[0.3em] uppercase text-accent mb-2">Your Selection</p>
                <h1 className="font-serif text-display-sm text-off-white">Shopping Cart</h1>
                {cart.length > 0 && (
                    <p className="font-sans text-sm text-muted mt-2">{cart.length} item{cart.length !== 1 ? 's' : ''}</p>
                )}
            </div>

            {cart.length === 0 ? (
                <div className="max-w-[1440px] mx-auto px-6 md:px-10 py-32 flex flex-col items-center text-center">
                    <svg width="48" height="48" fill="none" stroke="currentColor" strokeWidth="0.8" viewBox="0 0 24 24" className="text-muted mb-6">
                        <path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z" />
                        <line x1="3" y1="6" x2="21" y2="6" />
                        <path d="M16 10a4 4 0 0 1-8 0" />
                    </svg>
                    <p className="font-serif text-3xl text-muted mb-3">Your cart is empty</p>
                    <p className="font-sans text-sm text-muted/60 mb-8">Discover frames crafted for the considered eye.</p>
                    <Link to="/shop" className="font-mono text-xs tracking-widest uppercase text-accent border border-accent/30 px-8 py-4 hover:bg-accent hover:text-black transition-all duration-300">
                        Explore Collection
                    </Link>
                </div>
            ) : (
                <div className="max-w-[1440px] mx-auto px-6 md:px-10 py-10">
                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-10 lg:gap-16 items-start">
                        {/* Line Items */}
                        <div className="lg:col-span-2 space-y-0">
                            <div className="hidden md:grid grid-cols-[1fr_auto_auto_auto] gap-4 pb-3 border-b border-white/[0.06] font-mono text-[10px] tracking-widest uppercase text-muted">
                                <span>Product</span>
                                <span className="text-right">Price</span>
                                <span className="text-center">Qty</span>
                                <span className="text-right">Total</span>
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
                                            <p className="font-mono text-[10px] tracking-widest text-muted uppercase mb-1">{item.category}</p>
                                            <Link to={`/product/${item.id}`} className="font-serif text-lg text-off-white hover:text-accent transition-colors duration-300 leading-tight block mb-1">
                                                {item.name}
                                            </Link>
                                            {item.color && (
                                                <div className="flex items-center gap-1.5">
                                                    <span className="w-2.5 h-2.5 rounded-full border border-white/20" style={{ backgroundColor: item.color }} />
                                                    <span className="font-mono text-[9px] text-muted/60">{item.color}</span>
                                                </div>
                                            )}
                                            <button
                                                onClick={() => removeItem(item.id, item.color)}
                                                className="font-mono text-[10px] tracking-widest uppercase text-muted hover:text-red-400 transition-colors duration-300 mt-2 block"
                                            >
                                                Remove
                                            </button>
                                        </div>
                                    </div>

                                    {/* Price */}
                                    <p className="font-mono text-sm text-muted text-right hidden md:block">${item.price}</p>

                                    {/* Quantity */}
                                    <div className="flex items-center border border-white/[0.08] justify-self-start md:justify-center">
                                        <button
                                            onClick={() => updateQuantity(item.id, item.color, item.quantity - 1)}
                                            className="w-9 h-9 flex items-center justify-center text-muted hover:text-off-white transition-colors duration-300"
                                        >
                                            −
                                        </button>
                                        <span className="w-9 text-center font-mono text-sm text-off-white">{item.quantity}</span>
                                        <button
                                            onClick={() => updateQuantity(item.id, item.color, item.quantity + 1)}
                                            className="w-9 h-9 flex items-center justify-center text-muted hover:text-off-white transition-colors duration-300"
                                        >
                                            +
                                        </button>
                                    </div>

                                    {/* Line total */}
                                    <p className="font-mono text-sm text-accent text-right hidden md:block">${(item.price * item.quantity).toFixed(2)}</p>
                                </div>
                            ))}

                            <div className="pt-4 flex items-center justify-between">
                                <Link to="/shop" className="font-mono text-xs tracking-widest uppercase text-muted hover:text-off-white transition-colors duration-300 flex items-center gap-2">
                                    ← Continue Shopping
                                </Link>
                                <button
                                    onClick={clearCart}
                                    className="font-mono text-xs tracking-widest uppercase text-muted hover:text-red-400 transition-colors duration-300"
                                >
                                    Clear Cart
                                </button>
                            </div>
                        </div>

                        {/* Order Summary */}
                        <div className="bg-surface border border-white/[0.06] p-6 space-y-4">
                            <h2 className="font-serif text-xl text-off-white border-b border-white/[0.06] pb-4">Order Summary</h2>

                            <div className="space-y-3">
                                <div className="flex justify-between font-sans text-sm text-muted">
                                    <span>Subtotal ({cart.reduce((s, i) => s + i.quantity, 0)} items)</span>
                                    <span>${subtotal.toFixed(2)}</span>
                                </div>
                                <div className="flex justify-between font-sans text-sm text-muted">
                                    <span>Shipping</span>
                                    <span>{shipping === 0 ? 'Free' : `$${shipping.toFixed(2)}`}</span>
                                </div>
                                {shipping > 0 && (
                                    <p className="font-mono text-[10px] text-muted/60">
                                        Add ${(400 - subtotal).toFixed(2)} more for free shipping
                                    </p>
                                )}
                                <div className="flex justify-between font-sans text-sm text-muted">
                                    <span>Tax (est.)</span>
                                    <span>Calculated at checkout</span>
                                </div>
                            </div>

                            <div className="border-t border-white/[0.06] pt-4 flex justify-between items-baseline">
                                <span className="font-serif text-xl text-off-white">Total</span>
                                <span className="font-mono text-2xl text-accent">${total.toFixed(2)}</span>
                            </div>

                            <button className="w-full bg-accent text-black font-mono text-xs tracking-[0.2em] uppercase py-4 hover:bg-accent-dark transition-colors duration-400 mt-2">
                                Proceed to Checkout
                            </button>

                            <div className="flex items-center justify-center gap-3 pt-2">
                                <span className="font-mono text-[9px] tracking-wider text-muted/40">SECURE CHECKOUT</span>
                            </div>

                            {/* Promo code */}
                            <div className="pt-4 border-t border-white/[0.06]">
                                <p className="font-mono text-[10px] tracking-widest uppercase text-muted mb-3">Promo Code</p>
                                <form className="flex gap-0" onSubmit={(e) => e.preventDefault()}>
                                    <input
                                        type="text"
                                        placeholder="Enter code"
                                        className="flex-1 bg-surface-2 border border-white/[0.08] text-off-white font-mono text-xs px-3 py-2.5 outline-none focus:border-accent/50 transition-colors duration-300 placeholder-muted/30"
                                    />
                                    <button
                                        type="submit"
                                        className="bg-surface-2 border border-white/[0.08] border-l-0 font-mono text-xs tracking-widest uppercase text-muted px-3 hover:text-off-white transition-colors duration-300"
                                    >
                                        Apply
                                    </button>
                                </form>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </main>
    );
}
