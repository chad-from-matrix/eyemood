import { useState, useEffect } from 'react';
import { useLanguage } from '../context/LanguageContext';
import { fetchAllCustomers, fetchAllOrders } from './adminUtils';
import { useToast } from './AdminToast';

export default function AdminCustomers() {
    const { t } = useLanguage();
    const toast = useToast();
    const [customers, setCustomers] = useState([]);
    const [orders, setOrders] = useState([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState('');
    const [selected, setSelected] = useState(null);

    useEffect(() => {
        Promise.all([fetchAllCustomers(), fetchAllOrders()])
            .then(([c, o]) => { setCustomers(c.filter(u => !u.isAdmin)); setOrders(o); setLoading(false); })
            .catch(() => { toast('Failed to load data', 'error'); setLoading(false); });
    }, []);

    const getCustomerOrders = (uid) => orders.filter(o => o.userId === uid);
    const getTotal = (uid) => getCustomerOrders(uid).reduce((s, o) => s + (o.total || 0), 0);

    const fmtDate = (d) => {
        if (!d) return '—';
        try {
            const date = typeof d === 'string' ? new Date(d) : d?.toDate ? d.toDate() : new Date(d);
            if (isNaN(date)) return '—';
            return date.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
        } catch { return '—'; }
    };

    const filtered = customers.filter(c =>
        !search || c.name?.toLowerCase().includes(search.toLowerCase()) || c.email?.toLowerCase().includes(search.toLowerCase())
    );

    if (loading) return <div className="admin-loading"><div className="admin-spinner" />{t('auth.loading')}</div>;

    return (
        <div>
            <h1 className="admin-page-title" style={{ marginBottom: '20px' }}>{t('admin.customers')}</h1>

            <div className="admin-search">
                <input className="admin-input" style={{ maxWidth: '300px' }} placeholder={t('admin.search_customers')} value={search} onChange={e => setSearch(e.target.value)} />
            </div>

            <div className="admin-table-wrap">
                <table className="admin-table" style={{ minWidth: '640px' }}>
                    <thead><tr><th>{t('admin.name')}</th><th>{t('admin.email')}</th><th>{t('admin.registered')}</th><th>{t('admin.total_orders_col')}</th><th>{t('admin.total_spent')}</th><th>{t('admin.actions')}</th></tr></thead>
                    <tbody>
                        {filtered.map(c => (
                            <tr key={c.uid}>
                                <td style={{ color: '#F5F0E8', fontWeight: 500 }}>{c.name || '—'}</td>
                                <td>{c.email || '—'}</td>
                                <td style={{ fontSize: '11px', color: 'rgba(245,240,232,0.4)', whiteSpace: 'nowrap' }}>{fmtDate(c.createdAt)}</td>
                                <td>{getCustomerOrders(c.uid).length}</td>
                                <td style={{ fontFamily: 'var(--font-mono)', color: '#C9A96E' }}>SAR {getTotal(c.uid).toFixed(0)}</td>
                                <td><button className="admin-btn-outline" style={{ padding: '4px 10px', fontSize: '10px' }} onClick={() => setSelected(c)}>{t('admin.view')}</button></td>
                            </tr>
                        ))}
                        {filtered.length === 0 && <tr><td colSpan={6} style={{ textAlign: 'center', color: 'rgba(245,240,232,0.3)', padding: '24px' }}>{t('admin.no_data')}</td></tr>}
                    </tbody>
                </table>
            </div>

            {selected && (
                <div className="admin-modal-overlay" onClick={() => setSelected(null)}>
                    <div className="admin-modal" onClick={e => e.stopPropagation()}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
                            <h3 style={{ fontFamily: 'var(--font-serif)', fontSize: '18px', color: '#F5F0E8' }}>{t('admin.customer_details')}</h3>
                            <button onClick={() => setSelected(null)} style={{ background: 'none', border: 'none', color: 'rgba(245,240,232,0.4)', fontSize: '18px' }}>×</button>
                        </div>
                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', marginBottom: '16px' }}>
                            <div><span className="admin-label">{t('admin.name')}</span><p style={{ color: '#F5F0E8' }}>{selected.name || '—'}</p></div>
                            <div><span className="admin-label">{t('admin.email')}</span><p style={{ color: '#F5F0E8' }}>{selected.email || '—'}</p></div>
                            <div><span className="admin-label">{t('admin.phone')}</span><p style={{ color: '#F5F0E8' }}>{selected.phone || '—'}</p></div>
                            <div><span className="admin-label">{t('admin.registered')}</span><p style={{ color: '#F5F0E8' }}>{fmtDate(selected.createdAt)}</p></div>
                        </div>
                        <h4 className="admin-label" style={{ marginTop: '16px', marginBottom: '8px' }}>{t('admin.order_history')} ({getCustomerOrders(selected.uid).length})</h4>
                        {getCustomerOrders(selected.uid).length === 0 ? (
                            <p style={{ color: 'rgba(245,240,232,0.3)', fontSize: '12px' }}>{t('admin.no_data')}</p>
                        ) : getCustomerOrders(selected.uid).map(o => (
                            <div key={o.id} style={{ background: 'rgba(255,255,255,0.02)', borderRadius: '4px', padding: '10px', marginBottom: '6px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                <span style={{ fontFamily: 'var(--font-mono)', fontSize: '11px', color: 'rgba(245,240,232,0.5)' }}>#{o.id?.slice(-6)}</span>
                                <span style={{ fontSize: '11px', color: 'rgba(245,240,232,0.3)' }}>{fmtDate(o.createdAt)}</span>
                                <span style={{ fontFamily: 'var(--font-mono)', color: '#C9A96E', fontSize: '12px' }}>SAR {o.total || 0}</span>
                                <span className="admin-badge" style={{ background: 'rgba(201,169,110,0.1)', color: '#C9A96E' }}>{o.status || 'Pending'}</span>
                            </div>
                        ))}
                        {selected.prescriptions?.length > 0 && (
                            <>
                                <h4 className="admin-label" style={{ marginTop: '16px', marginBottom: '8px' }}>{t('admin.prescriptions')}</h4>
                                {selected.prescriptions.map((rx, i) => (
                                    <div key={i} style={{ background: 'rgba(255,255,255,0.02)', borderRadius: '4px', padding: '8px', marginBottom: '4px', fontSize: '11px', fontFamily: 'var(--font-mono)', color: 'rgba(245,240,232,0.5)' }}>
                                        {rx.name || 'Unnamed'} — SPH: L{rx.leftSph} R{rx.rightSph}
                                    </div>
                                ))}
                            </>
                        )}
                    </div>
                </div>
            )}
        </div>
    );
}
