import ProductCard from './ProductCard';

export default function ProductGrid({ products, onQuickView }) {
    if (!products || products.length === 0) {
        return (
            <div className="col-span-full py-20 text-center">
                <p className="font-serif text-2xl text-muted mb-2">No products found</p>
                <p className="font-sans text-sm text-muted/60">Try adjusting your filters</p>
            </div>
        );
    }

    return (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-px bg-white/[0.04]">
            {products.map((product) => (
                <div key={product.id} className="bg-black">
                    <ProductCard product={product} onQuickView={onQuickView} />
                </div>
            ))}
        </div>
    );
}
