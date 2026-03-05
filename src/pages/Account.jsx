import { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import { useWishlist } from '../context/WishlistContext';
import { useCartPopup } from '../context/CartPopupContext';
import {
    getUserDoc, updateUserDoc,
    loadPrescriptions, deletePrescription,
    loadAddresses, saveAddress, deleteAddress,
} from '../utils/firebaseUtils';
import { products } from '../data/products';

const TABS = ['profile', 'orders', 'addresses', 'wishlist', 'prescriptions'];

export default function Account() {
    const { user, loading, openAuthModal, logout, resetPassword } = useAuth();
    const { t, language } = useLanguage();
    const navigate = useNavigate();
    const isRTL = language === 'ar';

    const [activeTab, setActiveTab] = useState('profile');
    const [userData, setUserData] = useState(null);
    const [loadingData, setLoadingData] = useState(true);

    // Profile form
    const [editName, setEditName] = useState('');
    const [editPhone, setEditPhone] = useState('');
    const [profileSaved, setProfileSaved] = useState(false);

    // Addresses
    const [addresses, setAddresses] = useState([]);
    const [editingAddress, setEditingAddress] = useState(null);
    const [addrForm, setAddrForm] = useState({ name: '', phone: '', line1: '', line2: '', city: '', country: '', label: 'Home', isDefault: false });

    // Prescriptions
    const [prescriptions, setPrescriptions] = useState([]);

    // Redirect if not logged in
    useEffect(() => {
        if (!loading && !user) {
            navigate('/');
            openAuthModal('login', t('auth.login_required'));
        }
    }, [user, loading]);

    // Load user data
    useEffect(() => {
        if (user) {
            loadData();
        }
    }, [user]);

    const loadData = async () => {
        try {
            const data = await getUserDoc(user.uid);
            setUserData(data);
            setEditName(data?.name || user.displayName || '');
            setEditPhone(data?.phone || '');
            setAddresses(data?.addresses || []);
            setPrescriptions(data?.prescriptions || []);
        } catch (e) {
            console.error('Error loading user data:', e);
        }
        setLoadingData(false);
    };

    const handleSaveProfile = async () => {
        try {
            await updateUserDoc(user.uid, { name: editName, phone: editPhone });
            setProfileSaved(true);
            setTimeout(() => setProfileSaved(false), 2000);
        } catch (e) {
            console.error(e);
        }
    };

    const handleResetPassword = async () => {
        try {
            await resetPassword(user.email);
            alert(t('auth.reset_email_sent'));
        } catch (e) {
            console.error(e);
        }
    };

    const handleSaveAddress = async () => {
        const addr = editingAddress ? { ...addrForm, id: editingAddress } : addrForm;
        const saved = await saveAddress(user.uid, addr);
        await loadData();
        setEditingAddress(null);
        setAddrForm({ name: '', phone: '', line1: '', line2: '', city: '', country: '', label: 'Home', isDefault: false });
    };

    const handleDeleteAddress = async (id) => {
        await deleteAddress(user.uid, id);
        await loadData();
    };

    const handleDeletePrescription = async (id) => {
        await deletePrescription(user.uid, id);
        await loadData();
    };

    if (loading || !user) {
        return (
            <main className="min-h-screen pt-20 flex items-center justify-center">
                <div className="text-muted font-mono text-sm">{t('auth.loading')}</div>
            </main>
        );
    }

    const avatar = user.photoURL || null;
    const initial = (user.displayName || user.email || 'U')[0].toUpperCase();
    const orders = userData?.orders || [];

    const tabLabels = {
        profile: t('auth.profile'),
        orders: t('auth.my_orders'),
        addresses: t('auth.saved_addresses'),
        wishlist: t('auth.wishlist_title'),
        prescriptions: t('auth.prescription_records'),
    };

    const cardStyle = {
        background: 'rgba(255,255,255,0.03)',
        border: '1px solid rgba(255,255,255,0.06)',
        borderRadius: '6px', padding: '16px',
    };

    const inputStyle = {
        width: '100%', boxSizing: 'border-box',
        background: 'rgba(255,255,255,0.04)',
        border: '1px solid rgba(255,255,255,0.1)',
        color: '#F5F0E8', padding: '12px 14px',
        fontSize: '14px', fontFamily: 'var(--font-sans, Inter, sans-serif)',
        borderRadius: '4px', outline: 'none',
    };

    const labelStyle = {
        display: 'block', fontSize: '10px',
        fontFamily: 'var(--font-mono, monospace)',
        letterSpacing: '0.1em', textTransform: 'uppercase',
        color: 'rgba(245,240,232,0.5)', marginBottom: '6px',
    };

    const btnGold = {
        padding: '12px 24px', background: '#C9A96E', color: '#0A0A0A',
        border: 'none', fontSize: '11px', fontFamily: 'var(--font-mono, monospace)',
        letterSpacing: '0.15em', textTransform: 'uppercase',
        fontWeight: 600, cursor: 'pointer', borderRadius: '4px',
    };

    const btnOutline = {
        padding: '10px 20px', background: 'transparent',
        border: '1px solid rgba(255,255,255,0.1)', color: 'rgba(245,240,232,0.5)',
        fontSize: '11px', fontFamily: 'var(--font-mono, monospace)',
        letterSpacing: '0.1em', textTransform: 'uppercase',
        cursor: 'pointer', borderRadius: '4px',
    };

    return (
        <main className="min-h-screen pt-20 md:pt-24">
            <div className="max-w-[1440px] mx-auto px-4 md:px-10 py-8 md:py-12">
                {/* Header */}
                <div className="mb-6 md:mb-10">
                    <p className="font-mono text-[10px] tracking-[0.3em] uppercase text-accent mb-2">{t('auth.my_account')}</p>
                    <h1 className="font-serif text-3xl md:text-display-sm text-off-white">
                        {t('auth.welcome')}, {user.displayName || user.email}
                    </h1>
                </div>

                <div className="flex flex-col md:flex-row gap-6 md:gap-10">
                    {/* Sidebar / Tab row */}
                    <div className="md:w-56 shrink-0">
                        <div className="flex md:flex-col gap-1 overflow-x-auto scrollbar-hide pb-2 md:pb-0">
                            {TABS.map(tab => (
                                <button
                                    key={tab}
                                    onClick={() => setActiveTab(tab)}
                                    className={`whitespace-nowrap font-mono text-xs tracking-wider uppercase px-4 py-3 text-start transition-all duration-200 border-b-2 md:border-b-0 ${isRTL ? 'md:border-r-2 md:border-l-0' : 'md:border-l-2 md:border-r-0'
                                        } ${activeTab === tab
                                            ? 'border-accent text-accent'
                                            : 'border-transparent text-muted hover:text-off-white'
                                        }`}
                                >
                                    {tabLabels[tab]}
                                </button>
                            ))}
                            <button
                                onClick={logout}
                                className={`whitespace-nowrap font-mono text-xs tracking-wider uppercase px-4 py-3 text-start text-red-400/60 hover:text-red-400 transition-colors duration-200 mt-0 md:mt-4`}
                            >
                                {t('auth.logout')}
                            </button>
                        </div>
                    </div>

                    {/* Content */}
                    <div className="flex-1 min-w-0">
                        {/* ── PROFILE ── */}
                        {activeTab === 'profile' && (
                            <div>
                                <h2 className="font-serif text-xl text-off-white mb-6">{t('auth.profile')}</h2>
                                <div style={cardStyle} className="mb-6">
                                    <div className="flex items-center gap-4 mb-6">
                                        {avatar ? (
                                            <img src={avatar} alt="" className="w-16 h-16 rounded-full object-cover" />
                                        ) : (
                                            <div className="w-16 h-16 rounded-full bg-accent flex items-center justify-center text-black font-serif text-2xl font-bold">{initial}</div>
                                        )}
                                        <div>
                                            <p className="font-serif text-lg text-off-white">{user.displayName || editName}</p>
                                            <p className="font-mono text-xs text-muted">{user.email}</p>
                                        </div>
                                    </div>

                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
                                        <div>
                                            <label style={labelStyle}>{t('auth.full_name')}</label>
                                            <input type="text" value={editName} onChange={e => setEditName(e.target.value)} style={inputStyle} />
                                        </div>
                                        <div>
                                            <label style={labelStyle}>{t('auth.phone')}</label>
                                            <input type="tel" value={editPhone} onChange={e => setEditPhone(e.target.value)} style={inputStyle} placeholder="+966..." />
                                        </div>
                                    </div>

                                    <div className="flex items-center gap-3 flex-wrap">
                                        <button onClick={handleSaveProfile} style={btnGold}>
                                            {profileSaved ? '✓' : t('auth.save_changes')}
                                        </button>
                                        <button onClick={handleResetPassword} style={btnOutline}>
                                            {t('auth.change_password')}
                                        </button>
                                    </div>
                                </div>
                            </div>
                        )}

                        {/* ── ORDERS ── */}
                        {activeTab === 'orders' && (
                            <div>
                                <h2 className="font-serif text-xl text-off-white mb-6">{t('auth.my_orders')}</h2>
                                {orders.length === 0 ? (
                                    <div style={cardStyle} className="text-center py-12">
                                        <p className="font-serif text-lg text-muted mb-2">{t('auth.no_orders')}</p>
                                        <p className="font-sans text-sm text-muted/60 mb-6">{t('auth.start_shopping')}</p>
                                        <Link to="/shop" style={btnGold}>{t('auth.shop_now')}</Link>
                                    </div>
                                ) : (
                                    <div className="space-y-4">
                                        {orders.map(order => (
                                            <div key={order.id} style={cardStyle}>
                                                <div className="flex items-center justify-between mb-3 flex-wrap gap-2">
                                                    <p className="font-mono text-xs text-muted">#{order.id}</p>
                                                    <span className={`font-mono text-[9px] tracking-wider uppercase px-2 py-1 rounded ${order.status === 'Delivered' ? 'bg-green-500/10 text-green-400' :
                                                            order.status === 'Shipped' ? 'bg-blue-500/10 text-blue-400' :
                                                                'bg-accent/10 text-accent'
                                                        }`}>
                                                        {order.status}
                                                    </span>
                                                </div>
                                                <p className="font-mono text-[10px] text-muted/60 mb-2">{new Date(order.createdAt).toLocaleDateString()}</p>
                                                {order.items?.map((item, idx) => (
                                                    <div key={idx} className="flex items-center gap-3 py-2 border-t border-white/[0.04]">
                                                        {item.images?.[0] && (
                                                            <img src={item.images[0]} alt={item.name} className="w-12 h-10 object-cover bg-surface-2" />
                                                        )}
                                                        <div className="flex-1 min-w-0">
                                                            <p className="font-sans text-sm text-off-white truncate">{item.name}</p>
                                                            {item.lensData && (
                                                                <p className="font-mono text-[9px] text-muted/50">{item.lensData.lensPackage || item.lensData.powerTypeLabel}</p>
                                                            )}
                                                        </div>
                                                        <p className="font-mono text-xs text-accent">{language === 'ar' ? `ر.س ${item.price}` : `$${item.price}`}</p>
                                                    </div>
                                                ))}
                                            </div>
                                        ))}
                                    </div>
                                )}
                            </div>
                        )}

                        {/* ── ADDRESSES ── */}
                        {activeTab === 'addresses' && (
                            <div>
                                <div className="flex items-center justify-between mb-6">
                                    <h2 className="font-serif text-xl text-off-white">{t('auth.saved_addresses')}</h2>
                                    <button onClick={() => {
                                        setEditingAddress('new');
                                        setAddrForm({ name: '', phone: '', line1: '', line2: '', city: '', country: '', label: 'Home', isDefault: false });
                                    }} style={btnOutline}>+ {t('auth.add_address')}</button>
                                </div>

                                {editingAddress && (
                                    <div style={cardStyle} className="mb-6">
                                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                                            <div>
                                                <label style={labelStyle}>{t('auth.full_name')}</label>
                                                <input type="text" value={addrForm.name} onChange={e => setAddrForm(f => ({ ...f, name: e.target.value }))} style={inputStyle} />
                                            </div>
                                            <div>
                                                <label style={labelStyle}>{t('auth.phone')}</label>
                                                <input type="tel" value={addrForm.phone} onChange={e => setAddrForm(f => ({ ...f, phone: e.target.value }))} style={inputStyle} />
                                            </div>
                                            <div className="md:col-span-2">
                                                <label style={labelStyle}>{t('auth.address_line1')}</label>
                                                <input type="text" value={addrForm.line1} onChange={e => setAddrForm(f => ({ ...f, line1: e.target.value }))} style={inputStyle} />
                                            </div>
                                            <div className="md:col-span-2">
                                                <label style={labelStyle}>{t('auth.address_line2')}</label>
                                                <input type="text" value={addrForm.line2} onChange={e => setAddrForm(f => ({ ...f, line2: e.target.value }))} style={inputStyle} />
                                            </div>
                                            <div>
                                                <label style={labelStyle}>{t('auth.city')}</label>
                                                <input type="text" value={addrForm.city} onChange={e => setAddrForm(f => ({ ...f, city: e.target.value }))} style={inputStyle} />
                                            </div>
                                            <div>
                                                <label style={labelStyle}>{t('auth.country')}</label>
                                                <input type="text" value={addrForm.country} onChange={e => setAddrForm(f => ({ ...f, country: e.target.value }))} style={inputStyle} />
                                            </div>
                                        </div>
                                        <div className="flex items-center gap-4 mb-4">
                                            <div className="flex gap-2">
                                                {['Home', 'Work'].map(l => (
                                                    <button key={l} onClick={() => setAddrForm(f => ({ ...f, label: l }))}
                                                        className={`font-mono text-[10px] tracking-wider uppercase px-3 py-1.5 border rounded transition-colors ${addrForm.label === l ? 'border-accent text-accent' : 'border-white/10 text-muted'}`}>
                                                        {l}
                                                    </button>
                                                ))}
                                            </div>
                                            <label className="flex items-center gap-2 cursor-pointer font-mono text-xs text-muted">
                                                <input type="checkbox" checked={addrForm.isDefault} onChange={e => setAddrForm(f => ({ ...f, isDefault: e.target.checked }))} style={{ accentColor: '#C9A96E' }} />
                                                {t('auth.default_address')}
                                            </label>
                                        </div>
                                        <div className="flex gap-3">
                                            <button onClick={handleSaveAddress} style={btnGold}>{t('auth.save_changes')}</button>
                                            <button onClick={() => setEditingAddress(null)} style={btnOutline}>{t('auth.cancel')}</button>
                                        </div>
                                    </div>
                                )}

                                {addresses.length === 0 && !editingAddress && (
                                    <div style={cardStyle} className="text-center py-12">
                                        <p className="font-serif text-lg text-muted mb-2">{t('auth.no_addresses')}</p>
                                    </div>
                                )}

                                <div className="space-y-3">
                                    {addresses.map(addr => (
                                        <div key={addr.id} style={cardStyle} className="flex justify-between items-start gap-4">
                                            <div>
                                                <div className="flex items-center gap-2 mb-1">
                                                    <span className="font-mono text-[9px] tracking-wider uppercase px-1.5 py-0.5 border border-white/10 text-muted rounded">{addr.label}</span>
                                                    {addr.isDefault && <span className="font-mono text-[9px] tracking-wider uppercase text-accent">{t('auth.default')}</span>}
                                                </div>
                                                <p className="font-sans text-sm text-off-white">{addr.name}</p>
                                                <p className="font-mono text-xs text-muted">{addr.line1}{addr.line2 ? `, ${addr.line2}` : ''}</p>
                                                <p className="font-mono text-xs text-muted">{addr.city}, {addr.country}</p>
                                                <p className="font-mono text-xs text-muted/60">{addr.phone}</p>
                                            </div>
                                            <div className="flex gap-2">
                                                <button onClick={() => {
                                                    setEditingAddress(addr.id);
                                                    setAddrForm(addr);
                                                }} className="font-mono text-[10px] text-accent hover:underline">{t('auth.edit')}</button>
                                                <button onClick={() => handleDeleteAddress(addr.id)} className="font-mono text-[10px] text-red-400/60 hover:text-red-400">{t('auth.delete')}</button>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        )}

                        {/* ── WISHLIST ── */}
                        {activeTab === 'wishlist' && <WishlistSection t={t} language={language} />}

                        {/* ── PRESCRIPTIONS ── */}
                        {activeTab === 'prescriptions' && (
                            <div>
                                <h2 className="font-serif text-xl text-off-white mb-6">{t('auth.prescription_records')}</h2>
                                {prescriptions.length === 0 ? (
                                    <div style={cardStyle} className="text-center py-12">
                                        <p className="font-serif text-lg text-muted mb-2">{t('auth.no_prescriptions')}</p>
                                        <p className="font-sans text-sm text-muted/60">{t('auth.prescriptions_desc')}</p>
                                    </div>
                                ) : (
                                    <div className="space-y-3">
                                        {prescriptions.map(rx => (
                                            <div key={rx.id} style={cardStyle}>
                                                <div className="flex items-center justify-between mb-2">
                                                    <div>
                                                        <p className="font-sans text-sm text-off-white">{rx.name || t('auth.unnamed_rx')}</p>
                                                        <p className="font-mono text-[10px] text-muted/60">{rx.savedAt ? new Date(rx.savedAt).toLocaleDateString() : ''}</p>
                                                    </div>
                                                    <button onClick={() => handleDeletePrescription(rx.id)} className="font-mono text-[10px] text-red-400/60 hover:text-red-400">{t('auth.delete')}</button>
                                                </div>
                                                <div className="grid grid-cols-2 md:grid-cols-4 gap-2 mt-2">
                                                    {rx.leftSph != null && (
                                                        <div className="font-mono text-[10px] text-muted">
                                                            <span className="text-accent">L SPH:</span> {typeof rx.leftSph === 'number' ? rx.leftSph.toFixed(2) : rx.leftSph}
                                                        </div>
                                                    )}
                                                    {rx.rightSph != null && (
                                                        <div className="font-mono text-[10px] text-muted">
                                                            <span className="text-accent">R SPH:</span> {typeof rx.rightSph === 'number' ? rx.rightSph.toFixed(2) : rx.rightSph}
                                                        </div>
                                                    )}
                                                    {rx.leftCyl != null && (
                                                        <div className="font-mono text-[10px] text-muted">
                                                            <span className="text-accent">L CYL:</span> {typeof rx.leftCyl === 'number' ? rx.leftCyl.toFixed(2) : rx.leftCyl}
                                                        </div>
                                                    )}
                                                    {rx.rightCyl != null && (
                                                        <div className="font-mono text-[10px] text-muted">
                                                            <span className="text-accent">R CYL:</span> {typeof rx.rightCyl === 'number' ? rx.rightCyl.toFixed(2) : rx.rightCyl}
                                                        </div>
                                                    )}
                                                    {rx.leftAxis && (
                                                        <div className="font-mono text-[10px] text-muted">
                                                            <span className="text-accent">L Axis:</span> {rx.leftAxis}
                                                        </div>
                                                    )}
                                                    {rx.rightAxis && (
                                                        <div className="font-mono text-[10px] text-muted">
                                                            <span className="text-accent">R Axis:</span> {rx.rightAxis}
                                                        </div>
                                                    )}
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                )}
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </main>
    );
}

// Separated wishlist section to use the hook
function WishlistSection({ t, language }) {
    const { wishlist, toggleWishlist } = useWishlist();
    const { openLensModal } = useCartPopup();

    return (
        <div>
            <h2 className="font-serif text-xl text-off-white mb-6">{t('auth.wishlist_title')}</h2>
            {wishlist.length === 0 ? (
                <div style={{
                    background: 'rgba(255,255,255,0.03)',
                    border: '1px solid rgba(255,255,255,0.06)',
                    borderRadius: '6px', padding: '16px',
                }} className="text-center py-12">
                    <p className="font-serif text-lg text-muted mb-2">{t('auth.wishlist_empty')}</p>
                    <p className="font-sans text-sm text-muted/60 mb-6">{t('auth.wishlist_empty_desc')}</p>
                    <Link to="/shop" className="inline-block font-mono text-xs tracking-widest uppercase text-accent border border-accent/30 px-6 py-3 hover:bg-accent hover:text-black transition-all duration-300">
                        {t('auth.shop_now')}
                    </Link>
                </div>
            ) : (
                <div className="grid grid-cols-2 lg:grid-cols-3 gap-2 md:gap-4">
                    {wishlist.map(product => {
                        const fullProduct = products.find(p => p.id === product.id) || product;
                        return (
                            <div key={product.id} style={{
                                background: 'rgba(255,255,255,0.03)',
                                border: '1px solid rgba(255,255,255,0.06)',
                                borderRadius: '6px', overflow: 'hidden',
                            }}>
                                <Link to={`/product/${product.id}`}>
                                    <img src={fullProduct.images?.[0]} alt={fullProduct.name} className="w-full aspect-[4/3] object-cover" />
                                </Link>
                                <div className="p-3">
                                    <p className="font-serif text-sm text-off-white mb-1 truncate">{fullProduct.name}</p>
                                    <p className="font-mono text-xs text-accent mb-3">{language === 'ar' ? `ر.س ${fullProduct.price}` : `$${fullProduct.price}`}</p>
                                    <div className="flex gap-2">
                                        <button
                                            onClick={() => openLensModal({ ...fullProduct, color: fullProduct.colors?.[0] })}
                                            className="flex-1 py-2 font-mono text-[10px] tracking-wider uppercase border border-accent/30 text-accent hover:bg-accent hover:text-black transition-all duration-200"
                                        >
                                            {t('product.add_to_cart')}
                                        </button>
                                        <button
                                            onClick={() => toggleWishlist(product)}
                                            className="px-3 py-2 font-mono text-[10px] text-red-400/60 hover:text-red-400 border border-white/10 transition-colors duration-200"
                                        >
                                            ✕
                                        </button>
                                    </div>
                                </div>
                            </div>
                        );
                    })}
                </div>
            )}
        </div>
    );
}
