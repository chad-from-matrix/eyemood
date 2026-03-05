import { useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { products } from '../data/products';
import ImageGallery from '../components/ImageGallery';
import ProductCard from '../components/ProductCard';
import { useWishlist } from '../context/WishlistContext';
import { useLanguage } from '../context/LanguageContext';
import { useCartPopup } from '../context/CartPopupContext';

export default function ProductDetail() {
    const { id } = useParams();
    const navigate = useNavigate();
    const product = products.find((p) => p.id === parseInt(id));
    const { t, language } = useLanguage();

    const [selectedColor, setSelectedColor] = useState(product?.colors[0]);
    const [quantity, setQuantity] = useState(1);
    const [activeTab, setActiveTab] = useState(0);

    const { openLensModal } = useCartPopup();
    const { toggleWishlist, isWishlisted } = useWishlist();

    const tabs = [t('product_detail.description'), t('product_detail.lens_details'), t('product_detail.shipping_returns')];

    if (!product) {
        return (
            <div className="min-h-screen flex flex-col items-center justify-center pt-20">
                <p className="font-serif text-2xl text-muted mb-4">{t('product_detail.not_found')}</p>
                <Link to="/eyeglasses" className="font-mono text-xs tracking-widest uppercase text-accent border border-accent/30 px-6 py-3 hover:bg-accent hover:text-black transition-all duration-300">
                    {t('product_detail.back_to_shop')}
                </Link>
            </div>
        );
    }

    const related = products
        .filter((p) => p.id !== product.id && (p.frameShape === product.frameShape || p.gender === product.gender))
        .slice(0, 4);

    const handleAddToCart = () => {
        if (!product.inStock) return;
        openLensModal({ ...product, color: selectedColor, quantity });
    };

    const tabContent = [
        product.description +
        (language === 'ar' ? '\n\nجميع إطارات EYEMOOD مصنوعة يدويًا باستخدام أسيتات ممتازة وسبائك تيتانيوم من موردين معتمدين. يخضع كل زوج لعملية ضمان جودة من 38 خطوة قبل مغادرة الاستوديو لدينا.' : '\n\nAll EYEMOOD frames are handcrafted using premium acetate and titanium alloys sourced from certified suppliers. Each pair undergoes a 38-step quality assurance process before leaving our studio.'),
        `${t('product_detail.lens_details')}: ${product.lensType}\n\n${product.lensType === 'Clear'
            ? (language === 'ar' ? 'عدسات بولي كربونات بصرية شفافة للغاية. طلاء مضاد للانعكاس. مؤشر 1.6. خفيفة الوزن ومقاومة للصدمات.' : 'Crystal-clear optical-grade polycarbonate lenses. Anti-reflective coating. 1.6 index. Lightweight and impact-resistant.')
            : product.lensType === 'Tinted'
                ? (language === 'ar' ? 'عدسات ملونة متدرجة ممتازة. انتقال الضوء 85٪. حماية UV400. يتضمن طلاء مقاوم للخدش.' : 'Premium gradient tinted lenses. 85% light transmission. UV400 protection. Scratch-resistant coating included.')
                : (language === 'ar' ? 'عدسات متلونة بالضوء تتكيف من الداخل الشفاف إلى الخارج المظلم في أقل من 30 ثانية. حماية UV400. تقنية تنشيط درجة الحرارة.' : 'Photochromic lenses that adapt from clear indoors to dark outdoors in under 30 seconds. UV400 protection. Temperature-activated technology.')
        }`,
        language === 'ar' ? `شحن مجاني على الطلبات التي تزيد عن 400 دولار.\n\nشحن قياسي (3-5 أيام عمل): 15 دولار\nشحن سريع (1-2 يوما عمل): 25 دولار\n\nتأتي جميع مشتريات EYEMOOD بمدة إرجاع تبلغ 30 يوماً. يجب أن تكون الإطارات في حالتها الأصلية مع التغليف. العدسات الطبية غير قابلة للإرجاع.\n\nيغطي ضمان إطار مدى الحياة لدينا أي عيوب تصنيع - بدون تكلفة.` : `Free shipping on orders over $400.\n\nStandard shipping (3–5 business days): $15\nExpress shipping (1–2 business days): $25\n\nAll EYEMOOD purchases come with a 30-day return window. Frames must be in original condition with packaging intact. Prescription lenses are non-returnable.\n\nOur Lifetime Frame Guarantee covers any manufacturing defects — at no charge.`,
    ];

    return (
        <main className="min-h-screen pt-20 md:pt-24">
            {/* Breadcrumb */}
            <div className="max-w-[1440px] mx-auto px-6 md:px-10 py-4 border-b border-white/[0.06]">
                <div className="flex items-center gap-2 font-mono text-[10px] tracking-widest uppercase text-muted">
                    <Link to="/" className="hover:text-off-white transition-colors duration-300">{t('product_detail.home')}</Link>
                    <span className="rtl-flip">/</span>
                    <Link to="/eyeglasses" className="hover:text-off-white transition-colors duration-300">{t('product_detail.shop')}</Link>
                    <span className="rtl-flip">/</span>
                    <span className="text-off-white">{product.name}</span>
                </div>
            </div>

            {/* Product layout */}
            <div className="max-w-[1440px] mx-auto px-6 md:px-10 py-10 md:py-16">
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-20">
                    {/* Left: Gallery */}
                    <div className={language === 'ar' ? 'lg:order-last' : ''}>
                        <ImageGallery images={product.images} name={product.name} />
                    </div>

                    {/* Right: Info */}
                    <div className="flex flex-col">
                        {/* Tags */}
                        <div className="flex gap-2 mb-4">
                            <span className="font-mono text-[10px] tracking-widest uppercase bg-surface-2 text-muted px-2.5 py-1">
                                {product.gender || product.category}
                            </span>
                            <span className="font-mono text-[10px] tracking-widest uppercase bg-surface-2 text-muted px-2.5 py-1">
                                {product.frameShape}
                            </span>
                            {product.isNew && (
                                <span className="font-mono text-[10px] tracking-widest uppercase bg-accent text-black px-2.5 py-1">
                                    {language === 'ar' ? 'جديد' : 'New'}
                                </span>
                            )}
                        </div>

                        {/* Name + Price */}
                        <h1 className="font-serif text-4xl md:text-5xl text-off-white leading-tight mb-2">{product.name}</h1>
                        <div className="flex items-center gap-3 mb-6">
                            <p className="font-mono text-2xl text-accent">{language === 'ar' ? `ر.س ${product.price}` : `$${product.price}`}</p>
                            {product.originalPrice && (
                                <p className="font-mono text-base text-muted line-through">{language === 'ar' ? `ر.س ${product.originalPrice}` : `$${product.originalPrice}`}</p>
                            )}
                            {product.originalPrice && (
                                <span className="font-mono text-[10px] tracking-widest uppercase bg-accent/10 text-accent px-2 py-0.5">
                                    {t('product_detail.save')} {language === 'ar' ? `ر.س ${product.originalPrice - product.price}` : `$${product.originalPrice - product.price}`}
                                </span>
                            )}
                        </div>

                        <p className="font-sans text-sm text-muted leading-relaxed mb-8 max-w-sm">{product.description}</p>

                        {/* Color selection */}
                        <div className="mb-6">
                            <p className="font-mono text-[10px] tracking-[0.2em] uppercase text-muted mb-3">
                                {t('product_detail.frame_color')} — <span className="text-off-white">{selectedColor}</span>
                            </p>
                            <div className="flex gap-2.5">
                                {product.colors.map((color) => (
                                    <button
                                        key={color}
                                        onClick={() => setSelectedColor(color)}
                                        className={`w-8 h-8 rounded-full border-2 transition-all duration-300 ${selectedColor === color
                                            ? 'border-accent scale-110'
                                            : 'border-white/20 hover:border-white/50'
                                            }`}
                                        style={{ backgroundColor: color }}
                                        aria-label={`Select color ${color}`}
                                    />
                                ))}
                            </div>
                        </div>

                        {/* Size guide link */}
                        <button className={`text-left font-mono text-[10px] tracking-widest uppercase text-accent underline underline-offset-4 mb-6 hover:text-accent-dark transition-colors duration-300 w-fit ${language === 'ar' && 'text-right'}`}>
                            {t('product_detail.view_size_guide')}
                        </button>

                        {/* Quantity */}
                        <div className="mb-6">
                            <p className="font-mono text-[10px] tracking-[0.2em] uppercase text-muted mb-3">{t('product_detail.quantity')}</p>
                            <div className="flex items-center border border-white/[0.08] w-fit">
                                <button
                                    onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                                    className={`w-12 h-12 flex items-center justify-center text-muted hover:text-off-white transition-colors duration-300 text-xl border-white/[0.08] ${language === 'ar' ? 'border-l' : 'border-r'}`}
                                    aria-label="Decrease quantity"
                                >
                                    −
                                </button>
                                <span className="w-12 text-center font-mono text-sm text-off-white">{quantity}</span>
                                <button
                                    onClick={() => setQuantity((q) => q + 1)}
                                    className={`w-12 h-12 flex items-center justify-center text-muted hover:text-off-white transition-colors duration-300 text-xl border-white/[0.08] ${language === 'ar' ? 'border-r' : 'border-l'}`}
                                    aria-label="Increase quantity"
                                >
                                    +
                                </button>
                            </div>
                        </div>

                        {/* CTA Buttons */}
                        <div className="flex flex-col gap-3">
                            <button
                                onClick={handleAddToCart}
                                disabled={!product.inStock}
                                className={`w-full py-4 font-mono text-sm tracking-[0.2em] uppercase transition-all duration-400 flex items-center justify-center gap-2 ${product.inStock
                                    ? 'bg-accent text-black hover:bg-accent-dark'
                                    : 'bg-surface-2 text-muted cursor-not-allowed'
                                    }`}
                            >
                                {!product.inStock
                                    ? t('product.sold_out')
                                    : t('product.add_to_cart')}
                            </button>
                            <button
                                onClick={() => toggleWishlist(product)}
                                className={`w-full py-4 font-mono text-sm tracking-[0.2em] uppercase border transition-all duration-400 flex items-center justify-center gap-2 ${isWishlisted(product.id)
                                    ? 'border-accent text-accent'
                                    : 'border-white/[0.08] text-muted hover:border-accent/50 hover:text-accent'
                                    }`}
                            >
                                <svg width="16" height="16" fill={isWishlisted(product.id) ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="1.5" viewBox="0 0 24 24">
                                    <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
                                </svg>
                                {isWishlisted(product.id) ? t('product_detail.wishlisted') : t('product_detail.add_wishlist')}
                            </button>
                        </div>

                        {/* Trust signals */}
                        <div className="mt-8 pt-6 border-t border-white/[0.06] grid grid-cols-2 gap-4">
                            {[
                                { icon: '🚚', text: t('product_detail.free_shipping') },
                                { icon: '♻️', text: t('product_detail.thirty_day_returns') },
                                { icon: '🛡️', text: t('product_detail.lifetime_guarantee') },
                                { icon: '✋', text: t('product_detail.handcrafted_quality') },
                            ].map((item) => (
                                <div key={item.text} className="flex items-center gap-2">
                                    <span>{item.icon}</span>
                                    <span className="font-sans text-xs text-muted">{item.text}</span>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>

                {/* Tabs */}
                <div className="mt-16 md:mt-24">
                    <div className="flex border-b border-white/[0.06] overflow-x-auto scrollbar-hide">
                        {tabs.map((tab, i) => (
                            <button
                                key={tab}
                                onClick={() => setActiveTab(i)}
                                className={`font-mono text-xs tracking-widest uppercase px-6 py-4 transition-all duration-300 border-b-2 -mb-px whitespace-nowrap ${activeTab === i
                                    ? 'border-accent text-accent'
                                    : 'border-transparent text-muted hover:text-off-white'
                                    }`}
                            >
                                {tab}
                            </button>
                        ))}
                    </div>
                    <div className="py-8 max-w-2xl">
                        <p className="font-sans text-sm text-muted leading-relaxed whitespace-pre-line">{tabContent[activeTab]}</p>
                    </div>
                </div>

                {/* Related products */}
                {related.length > 0 && (
                    <div className="mt-16 md:mt-24">
                        <div className="mb-10">
                            <p className="font-mono text-[10px] tracking-[0.3em] uppercase text-accent mb-2">{t('product_detail.explore_more')}</p>
                            <h2 className="font-serif text-3xl md:text-4xl text-off-white">{t('product_detail.you_may_also_like')}</h2>
                        </div>
                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-px bg-white/[0.04]">
                            {related.map((p) => (
                                <div key={p.id} className="bg-black">
                                    <ProductCard product={p} />
                                </div>
                            ))}
                        </div>
                    </div>
                )}
            </div>
        </main>
    );
}
