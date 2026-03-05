import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { useAuth } from './AuthContext';
import { saveWishlistToFirestore, loadWishlistFromFirestore } from '../utils/firebaseUtils';

const WishlistContext = createContext(null);

export function WishlistProvider({ children }) {
    const { user } = useAuth();

    const [wishlist, setWishlist] = useState(() => {
        try {
            const saved = localStorage.getItem('eyemood-wishlist');
            return saved ? JSON.parse(saved) : [];
        } catch {
            return [];
        }
    });

    // Load & merge wishlist from Firestore on login
    useEffect(() => {
        if (!user) return;
        (async () => {
            try {
                const firestoreWishlist = await loadWishlistFromFirestore(user.uid);
                setWishlist(prev => {
                    // Merge: combine localStorage + Firestore, deduplicate by id
                    const merged = [...prev];
                    for (const item of firestoreWishlist) {
                        if (!merged.find(i => i.id === item.id)) {
                            merged.push(item);
                        }
                    }
                    localStorage.setItem('eyemood-wishlist', JSON.stringify(merged));
                    // Save merged result back to Firestore
                    saveWishlistToFirestore(user.uid, merged).catch(() => { });
                    return merged;
                });
            } catch (e) {
                console.error('Error loading wishlist from Firestore:', e);
            }
        })();
    }, [user]);

    const toggleWishlist = useCallback((product) => {
        setWishlist((prev) => {
            const exists = prev.find((i) => i.id === product.id);
            const next = exists ? prev.filter((i) => i.id !== product.id) : [...prev, product];
            localStorage.setItem('eyemood-wishlist', JSON.stringify(next));
            // Sync to Firestore if logged in
            if (user) {
                saveWishlistToFirestore(user.uid, next).catch(() => { });
            }
            return next;
        });
    }, [user]);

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
