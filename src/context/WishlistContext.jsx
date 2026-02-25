import { createContext, useContext, useState } from 'react';

const WishlistContext = createContext(null);

export function WishlistProvider({ children }) {
    const [wishlist, setWishlist] = useState(() => {
        try {
            const saved = localStorage.getItem('eyemood-wishlist');
            return saved ? JSON.parse(saved) : [];
        } catch {
            return [];
        }
    });

    const toggleWishlist = (product) => {
        setWishlist((prev) => {
            const exists = prev.find((i) => i.id === product.id);
            const next = exists ? prev.filter((i) => i.id !== product.id) : [...prev, product];
            localStorage.setItem('eyemood-wishlist', JSON.stringify(next));
            return next;
        });
    };

    const isWishlisted = (id) => wishlist.some((i) => i.id === id);
    const wishlistCount = wishlist.length;

    return (
        <WishlistContext.Provider value={{ wishlist, toggleWishlist, isWishlisted, wishlistCount }}>
            {children}
        </WishlistContext.Provider>
    );
}

export const useWishlist = () => {
    const context = useContext(WishlistContext);
    if (!context) throw new Error('useWishlist must be used within WishlistProvider');
    return context;
};
