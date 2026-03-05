import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import {
    onAuthStateChanged,
    signInWithEmailAndPassword,
    createUserWithEmailAndPassword,
    signInWithPopup,
    signOut,
    updateProfile,
    sendPasswordResetEmail,
} from 'firebase/auth';
import { auth, googleProvider, db } from '../firebase';
import { doc, getDoc } from 'firebase/firestore';
import { createUserDoc } from '../utils/firebaseUtils';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);
    const [isAdmin, setIsAdmin] = useState(false);
    const [authModalOpen, setAuthModalOpen] = useState(false);
    const [authModalTab, setAuthModalTab] = useState('login'); // 'login' | 'signup'
    const [authModalMessage, setAuthModalMessage] = useState('');

    useEffect(() => {
        const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
            setUser(firebaseUser);
            if (firebaseUser) {
                try {
                    const userDoc = await getDoc(doc(db, 'users', firebaseUser.uid));
                    setIsAdmin(userDoc.exists() && userDoc.data().isAdmin === true);
                } catch { setIsAdmin(false); }
            } else {
                setIsAdmin(false);
            }
            setLoading(false);
        });
        return unsubscribe;
    }, []);

    const login = useCallback(async (email, password) => {
        return signInWithEmailAndPassword(auth, email, password);
    }, []);

    const signup = useCallback(async (email, password, displayName) => {
        const cred = await createUserWithEmailAndPassword(auth, email, password);
        if (displayName) {
            await updateProfile(cred.user, { displayName });
        }
        await createUserDoc(cred.user.uid, {
            name: displayName || '',
            email: cred.user.email,
        });
        // Force user state update with displayName
        setUser({ ...cred.user, displayName });
        return cred;
    }, []);

    const loginWithGoogle = useCallback(async () => {
        const cred = await signInWithPopup(auth, googleProvider);
        await createUserDoc(cred.user.uid, {
            name: cred.user.displayName || '',
            email: cred.user.email,
            photoURL: cred.user.photoURL,
        });
        return cred;
    }, []);

    const logout = useCallback(async () => {
        return signOut(auth);
    }, []);

    const updateUserProfile = useCallback(async (data) => {
        if (auth.currentUser) {
            await updateProfile(auth.currentUser, data);
            setUser({ ...auth.currentUser, ...data });
        }
    }, []);

    const resetPassword = useCallback(async (email) => {
        return sendPasswordResetEmail(auth, email);
    }, []);

    const openAuthModal = useCallback((tab = 'login', message = '') => {
        setAuthModalTab(tab);
        setAuthModalMessage(message);
        setAuthModalOpen(true);
    }, []);

    const closeAuthModal = useCallback(() => {
        setAuthModalOpen(false);
        setAuthModalMessage('');
    }, []);

    return (
        <AuthContext.Provider
            value={{
                user,
                loading,
                isAdmin,
                login,
                signup,
                loginWithGoogle,
                logout,
                updateUserProfile,
                resetPassword,
                authModalOpen,
                authModalTab,
                authModalMessage,
                openAuthModal,
                closeAuthModal,
                setAuthModalTab,
            }}
        >
            {children}
        </AuthContext.Provider>
    );
}

export const useAuth = () => {
    const context = useContext(AuthContext);
    if (!context) throw new Error('useAuth must be used within AuthProvider');
    return context;
};
