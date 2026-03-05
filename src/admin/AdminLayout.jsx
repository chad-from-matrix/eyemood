import { useState, useEffect } from 'react';
import { Routes, Route, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import { AdminToastProvider } from './AdminToast';
import AdminDashboard from './AdminDashboard';
import AdminProducts from './AdminProducts';
import AdminOrders from './AdminOrders';
import AdminCustomers from './AdminCustomers';
import AdminPromos from './AdminPromos';
import AdminOffers from './AdminOffers';
import AdminLenses from './AdminLenses';
import AdminAnalytics from './AdminAnalytics';
import './AdminStyles.css';

const NAV_ITEMS = [
    { path: '/admin', label: 'admin.dashboard', icon: '▦', end: true },
    { path: '/admin/products', label: 'admin.products', icon: '◈' },
    { path: '/admin/orders', label: 'admin.orders', icon: '◉' },
    { path: '/admin/customers', label: 'admin.customers', icon: '◎' },
    { path: '/admin/promos', label: 'admin.promos', icon: '✦' },
    { path: '/admin/offers', label: 'admin.offers', icon: '◆' },
    { path: '/admin/lenses', label: 'admin.lenses', icon: '◐' },
    { path: '/admin/analytics', label: 'admin.analytics', icon: '◧' },
];

export default function AdminLayout() {
    const { logout } = useAuth();
    const { t, language } = useLanguage();
    const navigate = useNavigate();
    const isRTL = language === 'ar';
    const [sidebarOpen, setSidebarOpen] = useState(false);

    /* Disable custom cursor while admin is mounted */
    useEffect(() => {
        document.body.classList.add('admin-active');
        return () => document.body.classList.remove('admin-active');
    }, []);

    return (
        <AdminToastProvider>
            <div className="admin-layout" dir={isRTL ? 'rtl' : 'ltr'}>
                {/* Mobile overlay */}
                {sidebarOpen && (
                    <div onClick={() => setSidebarOpen(false)}
                        style={{ position: 'fixed', inset: 0, zIndex: 99, background: 'rgba(0,0,0,0.5)' }} />
                )}

                {/* Sidebar */}
                <aside className={`admin-sidebar ${sidebarOpen ? 'open' : ''}`}>
                    <div className="admin-sidebar-logo">EYEMOOD</div>
                    <nav className="admin-sidebar-nav">
                        {NAV_ITEMS.map(item => (
                            <NavLink
                                key={item.path}
                                to={item.path}
                                end={item.end}
                                onClick={() => setSidebarOpen(false)}
                                className={({ isActive }) => `admin-nav-link ${isActive ? 'active' : ''}`}
                            >
                                <span style={{ fontSize: '14px', width: '18px', textAlign: 'center' }}>{item.icon}</span>
                                {t(item.label)}
                            </NavLink>
                        ))}
                    </nav>
                    <div className="admin-sidebar-footer">
                        <button onClick={() => navigate('/')} className="admin-nav-link">
                            <span style={{ fontSize: '14px', width: '18px', textAlign: 'center' }}>←</span>
                            {t('admin.back_to_store')}
                        </button>
                        <button onClick={async () => { await logout(); navigate('/'); }} className="admin-nav-link" style={{ color: 'rgba(239,68,68,0.5)' }}>
                            <span style={{ fontSize: '14px', width: '18px', textAlign: 'center' }}>⏻</span>
                            {t('auth.logout')}
                        </button>
                    </div>
                </aside>

                {/* Content */}
                <main className="admin-content">
                    {/* Mobile header */}
                    <div className="admin-mobile-header">
                        <button onClick={() => setSidebarOpen(true)} style={{
                            background: 'none', border: 'none',
                            color: '#F5F0E8', padding: '8px',
                        }}>
                            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                <line x1="3" y1="6" x2="21" y2="6" /><line x1="3" y1="12" x2="21" y2="12" /><line x1="3" y1="18" x2="21" y2="18" />
                            </svg>
                        </button>
                        <span style={{ fontFamily: 'var(--font-serif)', fontSize: '16px', letterSpacing: '0.1em' }}>EYEMOOD</span>
                    </div>

                    <Routes>
                        <Route index element={<AdminDashboard />} />
                        <Route path="products" element={<AdminProducts />} />
                        <Route path="orders" element={<AdminOrders />} />
                        <Route path="customers" element={<AdminCustomers />} />
                        <Route path="promos" element={<AdminPromos />} />
                        <Route path="offers" element={<AdminOffers />} />
                        <Route path="lenses" element={<AdminLenses />} />
                        <Route path="analytics" element={<AdminAnalytics />} />
                    </Routes>
                </main>

                <style>{`
                    @media (max-width: 768px) {
                        .admin-mobile-header { display: flex !important; align-items: center; gap: 12px; margin-bottom: 16px; }
                    }
                    @media (min-width: 769px) {
                        .admin-mobile-header { display: none !important; }
                    }
                `}</style>
            </div>
        </AdminToastProvider>
    );
}
