import { createContext, useContext, useReducer, useEffect } from 'react';
import { useAuth } from './AuthContext';
import { saveCartToFirestore, loadCartFromFirestore } from '../utils/firebaseUtils';

const CartContext = createContext(null);

function cartReducer(state, action) {
    switch (action.type) {
        case 'ADD_ITEM': {
            const existing = state.find(
                (i) => i.id === action.payload.id && i.color === action.payload.color
            );
            if (existing) {
                return state.map((i) =>
                    i.id === action.payload.id && i.color === action.payload.color
                        ? { ...i, quantity: i.quantity + (action.payload.quantity || 1) }
                        : i
                );
            }
            return [...state, { ...action.payload, quantity: action.payload.quantity || 1 }];
        }
        case 'REMOVE_ITEM':
            return state.filter((i) => !(i.id === action.payload.id && i.color === action.payload.color));
        case 'UPDATE_QUANTITY':
            return state.map((i) =>
                i.id === action.payload.id && i.color === action.payload.color
                    ? { ...i, quantity: Math.max(1, action.payload.quantity) }
                    : i
            );
        case 'CLEAR_CART':
            return [];
        case 'LOAD_CART':
            return action.payload;
        default:
            return state;
    }
}

export function CartProvider({ children }) {
    const { user } = useAuth();

    const [cart, dispatch] = useReducer(cartReducer, [], () => {
        try {
            const saved = localStorage.getItem('eyemood-cart');
            return saved ? JSON.parse(saved) : [];
        } catch {
            return [];
        }
    });

    // Save to localStorage whenever cart changes
    useEffect(() => {
        localStorage.setItem('eyemood-cart', JSON.stringify(cart));
        // Sync to Firestore if logged in
        if (user) {
            saveCartToFirestore(user.uid, cart).catch(() => { });
        }
    }, [cart, user]);

    // Load & merge cart from Firestore on login
    useEffect(() => {
        if (!user) return;
        (async () => {
            try {
                const firestoreCart = await loadCartFromFirestore(user.uid);
                if (firestoreCart && firestoreCart.length > 0) {
                    dispatch({ type: 'LOAD_CART', payload: firestoreCart });
                }
            } catch (e) {
                console.error('Error loading cart from Firestore:', e);
            }
        })();
    }, [user]);

    const addItem = (item) => dispatch({ type: 'ADD_ITEM', payload: item });
    const removeItem = (id, color) => dispatch({ type: 'REMOVE_ITEM', payload: { id, color } });
    const updateQuantity = (id, color, quantity) =>
        dispatch({ type: 'UPDATE_QUANTITY', payload: { id, color, quantity } });
    const clearCart = () => dispatch({ type: 'CLEAR_CART' });

    const itemCount = cart.reduce((sum, i) => sum + i.quantity, 0);
    const subtotal = cart.reduce((sum, i) => sum + i.price * i.quantity, 0);

    return (
        <CartContext.Provider
            value={{ cart, addItem, removeItem, updateQuantity, clearCart, itemCount, subtotal }}
        >
            {children}
        </CartContext.Provider>
    );
}

export const useCart = () => {
    const context = useContext(CartContext);
    if (!context) throw new Error('useCart must be used within CartProvider');
    return context;
};
