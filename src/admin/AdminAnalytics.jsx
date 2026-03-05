import { useState, useEffect } from 'react';
import { useLanguage } from '../context/LanguageContext';
import { fetchDashboardStats, fetchAllPromos } from './adminUtils';

function SimpleBarChart({ data, label, color = '#C9A96E' }) {
    if (!data || data.length === 0) return <p style={{ color: 'rgba(245,240,232,0.3)', fontSize: '12px', textAlign: 'center', padding: '20px' }}>No data</p>;
    const max = Math.max(...data.map(d => d.value), 1);
    return (
        <div>
            <h4 className="admin-label" style={{ marginBottom: '12px' }}>{label}</h4>
            <div style={{ display: 'flex', alignItems: 'flex-end', gap: '2px', height: '120px' }}>
                {data.map((d, i) => (
                    <div key={i} style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'flex-end', height: '100%' }}>
                        <div style={{
                            width: '100%', maxWidth: '24px',
                            height: `${Math.max((d.value / max) * 100, 1)}%`,
                            background: color, borderRadius: '2px 2px 0 0',
                            minHeight: d.value > 0 ? '4px' : '1px',
                            opacity: d.value > 0 ? 1 : 0.15,
                            transition: 'height 0.3s ease',
                        }} title={`${d.label}: ${typeof d.value === 'number' ? d.value.toLocaleString() : d.value}`} />
                    </div>
                ))}
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '4px' }}>
                <span style={{ fontSize: '9px', fontFamily: 'var(--font-mono)', color: 'rgba(245,240,232,0.25)' }}>{data[0]?.label}</span>
                <span style={{ fontSize: '9px', fontFamily: 'var(--font-mono)', color: 'rgba(245,240,232,0.25)' }}>{data[data.length - 1]?.label}</span>
            </div>
        </div>
    );
}

export default function AdminAnalytics() {
    const { t } = useLanguage();
    const [stats, setStats] = useState(null);
    const [promos, setPromos] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        Promise.all([fetchDashboardStats(), fetchAllPromos()])
            .then(([s, p]) => { setStats(s); setPromos(p); setLoading(false); })
            .catch(() => setLoading(false));
    }, []);

    if (loading) return <div className="admin-loading"><div className="admin-spinner" />{t('auth.loading')}</div>;

    const allOrders = stats?.allOrders || [];
    const allCustomers = stats?.allCustomers || [];

    // Revenue per day (last 30 days)
    const revenueData = [];
    const now = new Date();
    for (let i = 29; i >= 0; i--) {
        const d = new Date(now); d.setDate(d.getDate() - i);
        const ds = d.toISOString().slice(0, 10);
        const dayOrders = allOrders.filter(o => {
            const oDate = o.createdAt ? (typeof o.createdAt === 'string' ? o.createdAt.slice(0, 10) : '') : '';
            return oDate === ds;
        });
        revenueData.push({ label: ds.slice(5), value: dayOrders.reduce((s, o) => s + (o.total || 0), 0) });
    }

    // Registrations per day
    const regData = [];
    for (let i = 29; i >= 0; i--) {
        const d = new Date(now); d.setDate(d.getDate() - i);
        const ds = d.toISOString().slice(0, 10);
        const count = allCustomers.filter(c => {
            const cDate = c.createdAt ? (typeof c.createdAt === 'string' ? c.createdAt.slice(0, 10) : '') : '';
            return cDate === ds;
        }).length;
        regData.push({ label: ds.slice(5), value: count });
    }

    // Top selling products
    const productSales = {};
    allOrders.forEach(o => {
        (o.items || []).forEach(item => {
            const name = item.name || 'Unknown';
            productSales[name] = (productSales[name] || 0) + (item.quantity || 1);
        });
    });
    const topProducts = Object.entries(productSales).sort((a, b) => b[1] - a[1]).slice(0, 8);

    // Most used lens packages
    const lensCounts = {};
    allOrders.forEach(o => {
        (o.items || []).forEach(item => {
            if (item.lensData?.lensPackage) {
                lensCounts[item.lensData.lensPackage] = (lensCounts[item.lensData.lensPackage] || 0) + 1;
            }
        });
    });
    const topLenses = Object.entries(lensCounts).sort((a, b) => b[1] - a[1]).slice(0, 5);

    return (
        <div>
            <h1 className="admin-page-title" style={{ marginBottom: '24px' }}>{t('admin.analytics')}</h1>

            <div className="admin-grid-2" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px', marginBottom: '28px' }}>
                <div className="admin-stat-card">
                    <SimpleBarChart data={revenueData} label={t('admin.daily_revenue')} color="#C9A96E" />
                </div>
                <div className="admin-stat-card">
                    <SimpleBarChart data={regData} label={t('admin.daily_signups')} color="#6EA5C9" />
                </div>
            </div>

            <div className="admin-grid-3" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '20px' }}>
                {/* Top Products */}
                <div className="admin-stat-card">
                    <h4 className="admin-label" style={{ marginBottom: '12px' }}>{t('admin.top_products')}</h4>
                    {topProducts.length === 0 ? <p style={{ color: 'rgba(245,240,232,0.3)', fontSize: '12px' }}>{t('admin.no_data')}</p> :
                        topProducts.map(([name, count], i) => (
                            <div key={i} style={{ display: 'flex', justifyContent: 'space-between', padding: '6px 0', borderBottom: '1px solid rgba(255,255,255,0.03)', fontSize: '12px' }}>
                                <span style={{ color: '#F5F0E8', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', flex: 1, marginRight: '8px' }}>{name}</span>
                                <span style={{ fontFamily: 'var(--font-mono)', color: '#C9A96E', flexShrink: 0 }}>{count}</span>
                            </div>
                        ))
                    }
                </div>

                {/* Lens usage */}
                <div className="admin-stat-card">
                    <h4 className="admin-label" style={{ marginBottom: '12px' }}>{t('admin.lens_usage')}</h4>
                    {topLenses.length === 0 ? <p style={{ color: 'rgba(245,240,232,0.3)', fontSize: '12px' }}>{t('admin.no_data')}</p> :
                        topLenses.map(([name, count], i) => (
                            <div key={i} style={{ display: 'flex', justifyContent: 'space-between', padding: '6px 0', borderBottom: '1px solid rgba(255,255,255,0.03)', fontSize: '12px' }}>
                                <span style={{ color: '#F5F0E8' }}>{name}</span>
                                <span style={{ fontFamily: 'var(--font-mono)', color: '#6EA5C9' }}>{count}</span>
                            </div>
                        ))
                    }
                </div>

                {/* Promo performance */}
                <div className="admin-stat-card">
                    <h4 className="admin-label" style={{ marginBottom: '12px' }}>{t('admin.promo_performance')}</h4>
                    {promos.length === 0 ? <p style={{ color: 'rgba(245,240,232,0.3)', fontSize: '12px' }}>{t('admin.no_data')}</p> :
                        promos.map(p => (
                            <div key={p.id} style={{ display: 'flex', justifyContent: 'space-between', padding: '6px 0', borderBottom: '1px solid rgba(255,255,255,0.03)', fontSize: '12px' }}>
                                <span style={{ fontFamily: 'var(--font-mono)', color: '#C9A96E', fontWeight: 600 }}>{p.code}</span>
                                <span style={{ color: 'rgba(245,240,232,0.5)' }}>{p.usageCount || 0} {t('admin.uses')}</span>
                            </div>
                        ))
                    }
                </div>
            </div>
        </div>
    );
}
