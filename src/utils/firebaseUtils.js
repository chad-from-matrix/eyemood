import {
    doc, getDoc, setDoc, updateDoc, arrayUnion, arrayRemove, Timestamp
} from 'firebase/firestore';
import { db } from '../firebase';

// ── User Document ──────────────────────────────────────────

export async function createUserDoc(uid, data) {
    const ref = doc(db, 'users', uid);
    const snap = await getDoc(ref);
    if (!snap.exists()) {
        await setDoc(ref, {
            name: data.name || '',
            email: data.email || '',
            phone: '',
            photoURL: data.photoURL || null,
            createdAt: Timestamp.now(),
            wishlist: [],
            cart: [],
            prescriptions: [],
            addresses: [],
            orders: [],
        });
    }
    return ref;
}

export async function getUserDoc(uid) {
    const ref = doc(db, 'users', uid);
    const snap = await getDoc(ref);
    return snap.exists() ? snap.data() : null;
}

export async function updateUserDoc(uid, data) {
    const ref = doc(db, 'users', uid);
    await updateDoc(ref, data);
}

// ── Wishlist ───────────────────────────────────────────────

export async function saveWishlistToFirestore(uid, wishlist) {
    await updateUserDoc(uid, { wishlist });
}

export async function loadWishlistFromFirestore(uid) {
    const data = await getUserDoc(uid);
    return data?.wishlist || [];
}

// ── Cart ───────────────────────────────────────────────────

export async function saveCartToFirestore(uid, cart) {
    await updateUserDoc(uid, { cart });
}

export async function loadCartFromFirestore(uid) {
    const data = await getUserDoc(uid);
    return data?.cart || [];
}

// ── Prescriptions ──────────────────────────────────────────

export async function savePrescription(uid, prescription) {
    const data = await getUserDoc(uid);
    const prescriptions = data?.prescriptions || [];
    const newRx = {
        id: Date.now().toString(),
        ...prescription,
        savedAt: new Date().toISOString(),
    };
    prescriptions.push(newRx);
    await updateUserDoc(uid, { prescriptions });
    return newRx;
}

export async function loadPrescriptions(uid) {
    const data = await getUserDoc(uid);
    return data?.prescriptions || [];
}

export async function deletePrescription(uid, rxId) {
    const data = await getUserDoc(uid);
    const prescriptions = (data?.prescriptions || []).filter(rx => rx.id !== rxId);
    await updateUserDoc(uid, { prescriptions });
}

// ── Addresses ──────────────────────────────────────────────

export async function saveAddress(uid, address) {
    const data = await getUserDoc(uid);
    const addresses = data?.addresses || [];
    if (address.id) {
        const idx = addresses.findIndex(a => a.id === address.id);
        if (idx >= 0) addresses[idx] = address;
    } else {
        address.id = Date.now().toString();
        addresses.push(address);
    }
    if (address.isDefault) {
        addresses.forEach(a => { if (a.id !== address.id) a.isDefault = false; });
    }
    await updateUserDoc(uid, { addresses });
    return address;
}

export async function loadAddresses(uid) {
    const data = await getUserDoc(uid);
    return data?.addresses || [];
}

export async function deleteAddress(uid, addressId) {
    const data = await getUserDoc(uid);
    const addresses = (data?.addresses || []).filter(a => a.id !== addressId);
    await updateUserDoc(uid, { addresses });
}

// ── Orders ─────────────────────────────────────────────────

export async function saveOrder(uid, order) {
    const orderData = {
        id: Date.now().toString(),
        ...order,
        createdAt: new Date().toISOString(),
        status: 'Processing',
    };
    // Save to user doc
    const data = await getUserDoc(uid);
    const orders = data?.orders || [];
    orders.unshift(orderData);
    await updateUserDoc(uid, { orders });
    // Also save to top-level orders collection
    await setDoc(doc(db, 'orders', orderData.id), { ...orderData, userId: uid });
    return orderData;
}
