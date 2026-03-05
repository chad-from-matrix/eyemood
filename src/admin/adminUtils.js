import {
    collection, doc, getDoc, getDocs, setDoc, updateDoc, deleteDoc,
    query, where, orderBy, limit, Timestamp, writeBatch
} from 'firebase/firestore';
import { ref, uploadBytes, getDownloadURL, deleteObject } from 'firebase/storage';
import { db, storage } from '../firebase';

// ── Products ───────────────────────────────────────────────

export async function fetchAllProducts() {
    const snap = await getDocs(collection(db, 'products'));
    return snap.docs.map(d => ({ id: d.id, ...d.data() }));
}

export async function saveProduct(product) {
    const id = product.id || doc(collection(db, 'products')).id;
    const data = { ...product, id, updatedAt: new Date().toISOString() };
    if (!product.id) data.createdAt = new Date().toISOString();
    await setDoc(doc(db, 'products', String(id)), data);
    return data;
}

export async function deleteProduct(id) {
    await deleteDoc(doc(db, 'products', String(id)));
}

export async function uploadProductImage(file, productId) {
    const ext = file.name.split('.').pop();
    const path = `products/${productId}/${Date.now()}.${ext}`;
    const storageRef = ref(storage, path);
    await uploadBytes(storageRef, file);
    return getDownloadURL(storageRef);
}

// ── Orders ─────────────────────────────────────────────────

export async function fetchAllOrders() {
    const snap = await getDocs(collection(db, 'orders'));
    return snap.docs.map(d => ({ id: d.id, ...d.data() }));
}

export async function updateOrderStatus(orderId, status) {
    const ref2 = doc(db, 'orders', orderId);
    await updateDoc(ref2, {
        status,
        [`statusHistory.${status}`]: new Date().toISOString(),
    });
}

// ── Customers ──────────────────────────────────────────────

export async function fetchAllCustomers() {
    const snap = await getDocs(collection(db, 'users'));
    return snap.docs.map(d => ({ uid: d.id, ...d.data() }));
}

// ── Promo Codes ────────────────────────────────────────────

export async function fetchAllPromos() {
    const snap = await getDocs(collection(db, 'promos'));
    return snap.docs.map(d => ({ id: d.id, ...d.data() }));
}

export async function savePromo(promo) {
    const id = promo.id || doc(collection(db, 'promos')).id;
    const data = { ...promo, id };
    await setDoc(doc(db, 'promos', id), data);
    return data;
}

export async function deletePromo(id) {
    await deleteDoc(doc(db, 'promos', id));
}

export async function validatePromoCode(code, orderTotal) {
    const q = query(collection(db, 'promos'), where('code', '==', code.toUpperCase()));
    const snap = await getDocs(q);
    if (snap.empty) return { valid: false, error: 'Invalid promo code' };
    const promo = { id: snap.docs[0].id, ...snap.docs[0].data() };
    if (!promo.active) return { valid: false, error: 'This code is no longer active' };
    if (promo.expiryDate && new Date(promo.expiryDate) < new Date()) return { valid: false, error: 'This code has expired' };
    if (promo.maxUses && promo.usageCount >= promo.maxUses) return { valid: false, error: 'This code has reached its usage limit' };
    if (promo.minOrder && orderTotal < promo.minOrder) return { valid: false, error: `Minimum order of SAR ${promo.minOrder} required` };

    let discount = 0;
    if (promo.discountType === 'percentage') {
        discount = (orderTotal * promo.discountValue) / 100;
    } else {
        discount = promo.discountValue;
    }
    discount = Math.min(discount, orderTotal);
    return { valid: true, promo, discount };
}

export async function incrementPromoUsage(promoId) {
    const ref2 = doc(db, 'promos', promoId);
    const snap = await getDoc(ref2);
    const current = snap.data()?.usageCount || 0;
    await updateDoc(ref2, { usageCount: current + 1 });
}

// ── Offers / Banners ───────────────────────────────────────

export async function fetchOffers() {
    const snap = await getDocs(collection(db, 'offers'));
    return snap.docs.map(d => ({ id: d.id, ...d.data() }));
}

export async function saveOffer(offer) {
    const id = offer.id || doc(collection(db, 'offers')).id;
    const data = { ...offer, id };
    await setDoc(doc(db, 'offers', id), data);
    return data;
}

export async function deleteOffer(id) {
    await deleteDoc(doc(db, 'offers', id));
}

// ── Lens Packages ──────────────────────────────────────────

export async function fetchLensPackages() {
    const snap = await getDocs(collection(db, 'lensPackages'));
    return snap.docs.map(d => ({ id: d.id, ...d.data() }));
}

export async function saveLensPackage(pkg) {
    const id = pkg.id || doc(collection(db, 'lensPackages')).id;
    const data = { ...pkg, id };
    await setDoc(doc(db, 'lensPackages', id), data);
    return data;
}

export async function deleteLensPackage(id) {
    await deleteDoc(doc(db, 'lensPackages', id));
}

// ── Analytics helpers ──────────────────────────────────────

export async function fetchDashboardStats() {
    const [orders, customers, products] = await Promise.all([
        fetchAllOrders(),
        fetchAllCustomers(),
        fetchAllProducts(),
    ]);

    const now = new Date();
    const todayStr = now.toISOString().slice(0, 10);
    const monthStr = now.toISOString().slice(0, 7);

    const todayOrders = orders.filter(o => o.createdAt?.slice(0, 10) === todayStr);
    const monthOrders = orders.filter(o => o.createdAt?.slice(0, 7) === monthStr);
    const monthRevenue = monthOrders.reduce((s, o) => s + (o.total || 0), 0);
    const pendingOrders = orders.filter(o => o.status === 'Pending' || o.status === 'Processing');

    return {
        ordersToday: todayOrders.length,
        ordersMonth: monthOrders.length,
        revenueMonth: monthRevenue,
        totalProducts: products.length,
        totalCustomers: customers.filter(c => !c.isAdmin).length,
        pendingOrders: pendingOrders.length,
        recentOrders: orders.sort((a, b) => (b.createdAt || '').localeCompare(a.createdAt || '')).slice(0, 10),
        lowStock: products.filter(p => !p.inStock),
        allOrders: orders,
        allProducts: products,
        allCustomers: customers,
    };
}
