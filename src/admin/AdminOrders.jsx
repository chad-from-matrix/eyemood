import { useState, useEffect } from 'react';
import { useLanguage } from '../context/LanguageContext';
import { fetchAllOrders, updateOrderStatus } from './adminUtils';
import { useToast } from './AdminToast';

const STATUSES = ['Pending', 'Confirmed', 'Processing', 'Shipped', 'Delivered', 'Cancelled'];

const fmtDate = (d) => {
    if (!d) return '—';
    try {
        const date = typeof d === 'string' ? new Date(d) : d?.toDate ? d.toDate() : new Date(d);
        if (isNaN(date)) return '—';
        return date.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
    } catch { return '—'; }
};

const fmtDateTime = (d) => {
    if (!d) return '—';
    try {
        const date = typeof d === 'string' ? new Date(d) : d?.toDate ? d.toDate() : new Date(d);
        if (isNaN(date)) return '—';
        return date.toLocaleString('en-GB', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' });
    } catch { return '—'; }
};

const statusColor = (s) => {
    switch (s) {
        case 'Delivered': return { bg: 'rgba(34,197,94,0.1)', color: '#22c55e' };
        case 'Shipped': return { bg: 'rgba(59,130,246,0.1)', color: '#3b82f6' };
        case 'Cancelled': return { bg: 'rgba(239,68,68,0.1)', color: '#ef4444' };
        default: return { bg: 'rgba(201,169,110,0.1)', color: '#C9A96E' };
    }
};

export default function AdminOrders() {
    const { t } = useLanguage();
    const toast = useToast();
    const [orders, setOrders] = useState([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState('');
    const [statusFilter, setStatusFilter] = useState('');
    const [selected, setSelected] = useState(null);

    useEffect(() => { load(); }, []);
    const load = async () => {
        try { setOrders(await fetchAllOrders()); }
        catch { toast('Failed to load orders', 'error'); }
        setLoading(false);
    };

    const handleStatusChange = async (orderId, status) => {
        try {
            await updateOrderStatus(orderId, status);
            setOrders(prev => prev.map(o => o.id === orderId ? { ...o, status } : o));
            if (selected?.id === orderId) setSelected(s => ({ ...s, status }));
            toast(`Order status → ${status}`);
        } catch { toast('Failed to update status', 'error'); }
    };

    const exportCSV = () => {
        if (filtered.length === 0) { toast('No orders to export', 'error'); return; }
        const headers = ['Order ID', 'Customer', 'Email', 'Products', 'Lens Packages', 'Date', 'Total (SAR)', 'Status'];
        const rows = filtered.map(o => [
            o.id,
            o.customerName || '',
            o.customerEmail || '',
            (o.items || []).map(i => `${i.name} x${i.quantity || 1}`).join('; '),
            (o.items || []).map(i => i.lensData?.lensPackage || 'N/A').join('; '),
            fmtDate(o.createdAt),
            o.total || 0,
            o.status || 'Pending',
        ]);
        const csv = [headers, ...rows].map(r => r.map(c => `"${String(c).replace(/"/g, '""')}"`).join(',')).join('\n');
        const blob = new Blob(['\ufeff' + csv], { type: 'text/csv;charset=utf-8' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a'); a.href = url; a.download = `eyemood-orders-${new Date().toISOString().slice(0, 10)}.csv`; a.click();
        URL.revokeObjectURL(url);
        toast(`Exported ${filtered.length} orders`);
    };

    const filtered = orders
        .filter(o => {
            if (search && !(o.customerName?.toLowerCase().includes(search.toLowerCase()) || o.id?.toLowerCase().includes(search.toLowerCase()) || o.customerEmail?.toLowerCase().includes(search.toLowerCase()))) return false;
            if (statusFilter && o.status !== statusFilter) return false;
            return true;
        })
        .sort((a, b) => {
            const da = a.createdAt ? new Date(a.createdAt) : new Date(0);
            const db = b.createdAt ? new Date(b.createdAt) : new Date(0);
            return db - da;
        });

    if (loading) return <div className="admin-loading"><div className="admin-spinner" />{t('auth.loading')}</div>;

    return (
        <div>
            <div className="admin-page-header">
                <h1 className="admin-page-title">{t('admin.orders')}</h1>
                <button className="admin-btn-outline" onClick={exportCSV}>↓ {t('admin.export_csv')}</button>
            </div>

            <div className="admin-search">
                <input className="admin-input" style={{ maxWidth: '280px' }} placeholder={t('admin.search_orders')} value={search} onChange={e => setSearch(e.target.value)} />
                <select className="admin-select" style={{ maxWidth: '160px' }} value={statusFilter} onChange={e => setStatusFilter(e.target.value)}>
                    <option value="">{t('admin.all_statuses')}</option>
                    {STATUSES.map(s => <option key={s} value={s}>{s}</option>)}
                </select>
            </div>

            <div className="admin-table-wrap">
                <table className="admin-table" style={{ minWidth: '700px' }}>
                    <thead><tr>
                        <th>{t('admin.order_id')}</th><th>{t('admin.customer')}</th><th>{t('admin.date')}</th>
                        <th>{t('admin.total')}</th><th>{t('admin.status')}</th><th>{t('admin.actions')}</th>
                    </tr></thead>
                    <tbody>
                        {filtered.map(o => (
                            <tr key={o.id}>
                                <td style={{ fontFamily: 'var(--font-mono)', fontSize: '11px' }}>#{o.id?.slice(-6)}</td>
                                <td>{o.customerName || '—'}</td>
                                <td style={{ fontSize: '11px', color: 'rgba(245,240,232,0.4)', whiteSpace: 'nowrap' }}>{fmtDate(o.createdAt)}</td>
                                <td style={{ fontFamily: 'var(--font-mono)', color: '#C9A96E', whiteSpace: 'nowrap' }}>SAR {o.total || 0}</td>
                                <td>
                                    <select className="admin-select" style={{ maxWidth: '130px', padding: '4px 8px', fontSize: '11px' }}
                                        value={o.status || 'Pending'} onChange={e => handleStatusChange(o.id, e.target.value)}>
                                        {STATUSES.map(s => <option key={s} value={s}>{s}</option>)}
                                    </select>
                                </td>
                                <td><button className="admin-btn-outline" style={{ padding: '4px 10px', fontSize: '10px' }} onClick={() => setSelected(o)}>{t('admin.view')}</button></td>
                            </tr>
                        ))}
                        {filtered.length === 0 && <tr><td colSpan={6} style={{ textAlign: 'center', color: 'rgba(245,240,232,0.3)', padding: '24px' }}>{t('admin.no_data')}</td></tr>}
                    </tbody>
                </table>
            </div>

            {/* Order Detail Modal */}
            {selected && (
                <div className="admin-modal-overlay" onClick={() => setSelected(null)}>
                    <div className="admin-modal" onClick={e => e.stopPropagation()}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
                            <h3 style={{ fontFamily: 'var(--font-serif)', fontSize: '18px', color: '#F5F0E8' }}>{t('admin.order_details')}</h3>
                            <button onClick={() => setSelected(null)} style={{ background: 'none', border: 'none', color: 'rgba(245,240,232,0.4)', fontSize: '18px' }}>×</button>
                        </div>
                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', marginBottom: '16px' }}>
                            <div><span className="admin-label">{t('admin.order_id')}</span><p style={{ color: '#F5F0E8', fontSize: '13px', fontFamily: 'var(--font-mono)' }}>#{selected.id}</p></div>
                            <div><span className="admin-label">{t('admin.status')}</span>
                                <select className="admin-select" value={selected.status || 'Pending'} onChange={e => handleStatusChange(selected.id, e.target.value)}>
                                    {STATUSES.map(s => <option key={s} value={s}>{s}</option>)}
                                </select>
                            </div>
                            <div><span className="admin-label">{t('admin.customer')}</span><p style={{ color: '#F5F0E8', fontSize: '13px' }}>{selected.customerName || '—'}</p></div>
                            <div><span className="admin-label">{t('admin.email')}</span><p style={{ color: '#F5F0E8', fontSize: '13px' }}>{selected.customerEmail || selected.userId || '—'}</p></div>
                            <div><span className="admin-label">{t('admin.date')}</span><p style={{ color: '#F5F0E8', fontSize: '13px' }}>{fmtDateTime(selected.createdAt)}</p></div>
                            <div><span className="admin-label">{t('admin.total')}</span><p style={{ color: '#C9A96E', fontSize: '16px', fontFamily: 'var(--font-mono)' }}>SAR {selected.total || 0}</p></div>
                        </div>

                        {/* Shipping address */}
                        {selected.address && (
                            <div style={{ marginBottom: '16px' }}>
                                <span className="admin-label">Shipping Address</span>
                                <p style={{ color: '#F5F0E8', fontSize: '12px' }}>{typeof selected.address === 'string' ? selected.address : `${selected.address.street || ''}, ${selected.address.city || ''}, ${selected.address.country || ''}`}</p>
                            </div>
                        )}

                        <h4 className="admin-label" style={{ marginTop: '16px', marginBottom: '8px' }}>{t('admin.items')}</h4>
                        {(selected.items || []).length === 0 ? (
                            <p style={{ color: 'rgba(245,240,232,0.3)', fontSize: '12px' }}>{t('admin.no_data')}</p>
                        ) : selected.items.map((item, idx) => (
                            <div key={idx} style={{ background: 'rgba(255,255,255,0.02)', borderRadius: '4px', padding: '10px', marginBottom: '8px' }}>
                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                    <p style={{ color: '#F5F0E8', fontSize: '13px', fontWeight: 500 }}>{item.name}</p>
                                    <span style={{ fontFamily: 'var(--font-mono)', fontSize: '12px', color: '#C9A96E' }}>x{item.quantity || 1} — SAR {item.price || 0}</span>
                                </div>
                                {item.color && <p style={{ fontSize: '11px', color: 'rgba(245,240,232,0.4)', marginTop: '2px' }}>Color: {item.color}</p>}
                                {item.lensData && (
                                    <div style={{ marginTop: '4px', fontSize: '11px', color: 'rgba(245,240,232,0.4)', fontFamily: 'var(--font-mono)' }}>
                                        <p>{t('admin.lens')}: {item.lensData.lensPackage || '—'} | {t('admin.power')}: {item.lensData.powerTypeLabel || '—'}</p>
                                        {item.lensData.prescription && (
                                            <p>SPH: L{item.lensData.prescription.leftSph} R{item.lensData.prescription.rightSph}
                                                {item.lensData.prescription.leftCyl != null && ` | CYL: L${item.lensData.prescription.leftCyl} R${item.lensData.prescription.rightCyl}`}
                                                {item.lensData.prescription.leftAxis && ` | Axis: L${item.lensData.prescription.leftAxis} R${item.lensData.prescription.rightAxis}`}
                                            </p>
                                        )}
                                    </div>
                                )}
                            </div>
                        ))}
                    </div>
                </div>
            )}
        </div>
    );
}
