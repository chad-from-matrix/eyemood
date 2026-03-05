import { useState, useEffect } from 'react';
import { useLanguage } from '../context/LanguageContext';
import { fetchDashboardStats } from './adminUtils';

export default function AdminDashboard() {
    const { t } = useLanguage();
    const [stats, setStats] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchDashboardStats().then(s => { setStats(s); setLoading(false); }).catch(() => setLoading(false));
    }, []);

    if (loading) return <div className="admin-loading"><div className="admin-spinner" />{t('auth.loading')}</div>;

    const cards = [
        { label: t('admin.orders_today'), value: stats?.ordersToday ?? 0, color: '#C9A96E' },
        { label: t('admin.orders_month'), value: stats?.ordersMonth ?? 0, color: '#6EA5C9' },
        { label: t('admin.revenue_month'), value: `SAR ${(stats?.revenueMonth ?? 0).toLocaleString()}`, color: '#22c55e' },
        { label: t('admin.total_products'), value: stats?.totalProducts ?? 0, color: '#a78bfa' },
        { label: t('admin.total_customers'), value: stats?.totalCustomers ?? 0, color: '#f59e0b' },
        { label: t('admin.pending_orders'), value: stats?.pendingOrders ?? 0, color: '#ef4444' },
    ];

    return (
        <div>
            <h1 className="admin-page-title" style={{ marginBottom: '24px' }}>{t('admin.dashboard')}</h1>

            {/* Stat cards */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(180px, 1fr))', gap: '12px', marginBottom: '32px' }}>
                {cards.map((c, i) => (
                    <div key={i} className="admin-stat-card">
                        <div className="admin-stat-value" style={{ color: c.color }}>{c.value}</div>
                        <div className="admin-stat-label">{c.label}</div>
                    </div>
                ))}
            </div>

            <div className="admin-grid-2" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
                {/* Recent Orders */}
                <div>
                    <h3 style={{ fontFamily: 'var(--font-serif)', fontSize: '18px', color: '#F5F0E8', marginBottom: '12px' }}>{t('admin.recent_orders')}</h3>
                    <div className="admin-table-wrap">
                        {(stats?.recentOrders || []).length === 0 ? (
                            <p style={{ padding: '20px', color: 'rgba(245,240,232,0.3)', fontFamily: 'var(--font-mono)', fontSize: '12px', textAlign: 'center' }}>{t('admin.no_data')}</p>
                        ) : (
                            <table className="admin-table">
                                <thead><tr><th>{t('admin.order_id')}</th><th>{t('admin.customer')}</th><th>{t('admin.total')}</th><th>{t('admin.status')}</th></tr></thead>
                                <tbody>
                                    {stats.recentOrders.map(o => (
                                        <tr key={o.id}>
                                            <td style={{ fontFamily: 'var(--font-mono)', fontSize: '11px' }}>#{o.id?.slice(-6)}</td>
                                            <td>{o.customerName || o.userId?.slice(0, 8) || '—'}</td>
                                            <td style={{ color: '#C9A96E', fontFamily: 'var(--font-mono)' }}>SAR {o.total || 0}</td>
                                            <td><span className="admin-badge" style={{
                                                background: o.status === 'Delivered' ? 'rgba(34,197,94,0.1)' : o.status === 'Shipped' ? 'rgba(59,130,246,0.1)' : 'rgba(201,169,110,0.1)',
                                                color: o.status === 'Delivered' ? '#22c55e' : o.status === 'Shipped' ? '#3b82f6' : '#C9A96E',
                                            }}>{o.status || 'Pending'}</span></td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        )}
                    </div>
                </div>

                {/* Low Stock */}
                <div>
                    <h3 style={{ fontFamily: 'var(--font-serif)', fontSize: '18px', color: '#F5F0E8', marginBottom: '12px' }}>{t('admin.low_stock')}</h3>
                    <div style={{ background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.04)', borderRadius: '6px', padding: '16px' }}>
                        {(stats?.lowStock || []).length === 0 ? (
                            <p style={{ color: 'rgba(34,197,94,0.6)', fontFamily: 'var(--font-mono)', fontSize: '12px', textAlign: 'center' }}>✓ {t('admin.all_in_stock')}</p>
                        ) : (
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                                {stats.lowStock.map(p => (
                                    <div key={p.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '8px', background: 'rgba(239,68,68,0.04)', borderRadius: '4px' }}>
                                        <span style={{ fontSize: '13px' }}>{p.name}</span>
                                        <span className="admin-badge" style={{ background: 'rgba(239,68,68,0.1)', color: '#ef4444' }}>{t('admin.out_of_stock')}</span>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
}
