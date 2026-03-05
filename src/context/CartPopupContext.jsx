import { createContext, useContext, useState, useRef, useCallback } from 'react';

const CartPopupContext = createContext(null);

export function CartPopupProvider({ children }) {
    // Popup state
    const [popupVisible, setPopupVisible] = useState(false);
    const [popupProduct, setPopupProduct] = useState('');
    const popupTimer = useRef(null);

    // Lens modal state
    const [lensModalOpen, setLensModalOpen] = useState(false);
    const [lensModalProduct, setLensModalProduct] = useState(null);

    const showPopup = useCallback((productName) => {
        if (popupTimer.current) clearTimeout(popupTimer.current);
        setPopupProduct(productName);
        setPopupVisible(true);
        popupTimer.current = setTimeout(() => {
            setPopupVisible(false);
        }, 3000);
    }, []);

    const hidePopup = useCallback(() => {
        if (popupTimer.current) clearTimeout(popupTimer.current);
        setPopupVisible(false);
    }, []);

    const openLensModal = useCallback((product) => {
        setLensModalProduct(product);
        setLensModalOpen(true);
    }, []);

    const closeLensModal = useCallback(() => {
        setLensModalOpen(false);
        setLensModalProduct(null);
    }, []);

    return (
        <CartPopupContext.Provider
            value={{
                popupVisible,
                popupProduct,
                showPopup,
                hidePopup,
                lensModalOpen,
                lensModalProduct,
                openLensModal,
                closeLensModal,
            }}
        >
            {children}
        </CartPopupContext.Provider>
    );
}

export const useCartPopup = () => {
    const context = useContext(CartPopupContext);
    if (!context) throw new Error('useCartPopup must be used within CartPopupProvider');
    return context;
};
