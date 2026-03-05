import { useState, useEffect } from 'react';
import { useLanguage } from '../context/LanguageContext';
import { fetchAllPromos, savePromo, deletePromo } from './adminUtils';
import { useToast } from './AdminToast';

export default function AdminPromos() {
    const { t } = useLanguage();
    const toast = useToast();
    const [promos, setPromos] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showForm, setShowForm] = useState(false);
    const [editing, setEditing] = useState(null);
    const [form, setForm] = useState({
        code: '', discountType: 'percentage', discountValue: '', minOrder: '',
        maxUses: '', expiryDate: '', active: true, applicableTo: 'all',
    });

    useEffect(() => { load(); }, []);
    const load = async () => {
        try { setPromos(await fetchAllPromos()); }
        catch { toast('Failed to load promo codes', 'error'); }
        setLoading(false);
    };

    const openNew = () => {
        setEditing(null);
        setForm({ code: '', discountType: 'percentage', discountValue: '', minOrder: '', maxUses: '', expiryDate: '', active: true, applicableTo: 'all' });
        setShowForm(true);
    };

    const openEdit = (p) => {
        setEditing(p);
        setForm({ code: p.code || '', discountType: p.discountType || 'percentage', discountValue: p.discountValue || '', minOrder: p.minOrder || '', maxUses: p.maxUses || '', expiryDate: p.expiryDate || '', active: p.active !== false, applicableTo: p.applicableTo || 'all' });
        setShowForm(true);
    };

    const handleSave = async () => {
        if (!form.code.trim() || !form.discountValue) { toast('Code and discount value are required', 'error'); return; }
        try {
            const data = { ...form, code: form.code.toUpperCase().trim(), discountValue: Number(form.discountValue), minOrder: form.minOrder ? Number(form.minOrder) : 0, maxUses: form.maxUses ? Number(form.maxUses) : null, usageCount: editing?.usageCount || 0 };
            if (editing) data.id = editing.id;
            await savePromo(data);
            toast(editing ? 'Promo code updated' : 'Promo code created');
            await load();
            setShowForm(false);
        } catch { toast('Failed to save promo code', 'error'); }
    };

    const handleDelete = async (id) => {
        try { await deletePromo(id); toast('Promo code deleted'); await load(); }
        catch { toast('Failed to delete', 'error'); }
    };

    const handleToggle = async (p) => {
        try { await savePromo({ ...p, active: !p.active }); toast(p.active ? 'Promo deactivated' : 'Promo activated'); await load(); }
        catch { toast('Failed to toggle', 'error'); }
    };

    const fmtDate = (d) => {
        if (!d) return '—';
        try { return new Date(d + 'T00:00:00').toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }); }
        catch { return d; }
    };

    if (loading) return <div className="admin-loading"><div className="admin-spinner" />{t('auth.loading')}</div>;

    return (
        <div>
            <div className="admin-page-header">
                <h1 className="admin-page-title">{t('admin.promos')}</h1>
                <button className="admin-btn-gold" onClick={openNew}>+ {t('admin.add_promo')}</button>
            </div>

            <div className="admin-table-wrap">
                <table className="admin-table" style={{ minWidth: '700px' }}>
                    <thead><tr>
                        <th>{t('admin.code')}</th><th>{t('admin.discount')}</th><th>{t('admin.min_order')}</th>
                        <th>{t('admin.usage')}</th><th>{t('admin.expiry')}</th><th>{t('admin.active')}</th><th>{t('admin.actions')}</th>
                    </tr></thead>
                    <tbody>
                        {promos.map(p => (
                            <tr key={p.id}>
                                <td style={{ fontFamily: 'var(--font-mono)', color: '#C9A96E', fontWeight: 600, letterSpacing: '0.05em' }}>{p.code}</td>
                                <td>{p.discountType === 'percentage' ? `${p.discountValue}%` : `SAR ${p.discountValue}`}</td>
                                <td>{p.minOrder ? `SAR ${p.minOrder}` : '—'}</td>
                                <td><span style={{ fontFamily: 'var(--font-mono)' }}>{p.usageCount || 0}</span>{p.maxUses ? ` / ${p.maxUses}` : ''}</td>
                                <td style={{ fontSize: '11px', whiteSpace: 'nowrap' }}>{fmtDate(p.expiryDate)}</td>
                                <td><input type="checkbox" className="admin-toggle" checked={p.active !== false} onChange={() => handleToggle(p)} /></td>
                                <td>
                                    <div style={{ display: 'flex', gap: '6px' }}>
                                        <button className="admin-btn-outline" style={{ padding: '4px 10px', fontSize: '10px' }} onClick={() => openEdit(p)}>{t('auth.edit')}</button>
                                        <button className="admin-btn-danger" style={{ padding: '4px 10px', fontSize: '10px' }} onClick={() => handleDelete(p.id)}>{t('auth.delete')}</button>
                                    </div>
                                </td>
                            </tr>
                        ))}
                        {promos.length === 0 && <tr><td colSpan={7} style={{ textAlign: 'center', color: 'rgba(245,240,232,0.3)', padding: '24px' }}>{t('admin.no_data')}</td></tr>}
                    </tbody>
                </table>
            </div>

            {showForm && (
                <div className="admin-modal-overlay" onClick={() => setShowForm(false)}>
                    <div className="admin-modal" onClick={e => e.stopPropagation()} style={{ maxWidth: '480px' }}>
                        <h3 style={{ fontFamily: 'var(--font-serif)', fontSize: '18px', color: '#F5F0E8', marginBottom: '20px' }}>
                            {editing ? t('admin.edit_promo') : t('admin.add_promo')}
                        </h3>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                            <div><label className="admin-label">{t('admin.code')} *</label><input className="admin-input" value={form.code} onChange={e => setForm(f => ({ ...f, code: e.target.value }))} placeholder="EYEMOOD20" style={{ textTransform: 'uppercase', fontFamily: 'var(--font-mono)', letterSpacing: '0.1em' }} /></div>
                            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                                <div><label className="admin-label">{t('admin.discount_type')}</label>
                                    <select className="admin-select" value={form.discountType} onChange={e => setForm(f => ({ ...f, discountType: e.target.value }))}>
                                        <option value="percentage">{t('admin.percentage')}</option><option value="fixed">{t('admin.fixed_amount')}</option>
                                    </select>
                                </div>
                                <div><label className="admin-label">{t('admin.discount_value')} *</label><input className="admin-input" type="number" value={form.discountValue} onChange={e => setForm(f => ({ ...f, discountValue: e.target.value }))} /></div>
                            </div>
                            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                                <div><label className="admin-label">{t('admin.min_order')} (SAR)</label><input className="admin-input" type="number" value={form.minOrder} onChange={e => setForm(f => ({ ...f, minOrder: e.target.value }))} /></div>
                                <div><label className="admin-label">{t('admin.max_uses')}</label><input className="admin-input" type="number" value={form.maxUses} onChange={e => setForm(f => ({ ...f, maxUses: e.target.value }))} /></div>
                            </div>
                            <div><label className="admin-label">{t('admin.expiry')}</label><input className="admin-input" type="date" value={form.expiryDate} onChange={e => setForm(f => ({ ...f, expiryDate: e.target.value }))} /></div>
                            <div><label className="admin-label">{t('admin.applicable_to')}</label>
                                <select className="admin-select" value={form.applicableTo} onChange={e => setForm(f => ({ ...f, applicableTo: e.target.value }))}>
                                    <option value="all">{t('admin.all_products')}</option>
                                    <option value="men">Men</option><option value="women">Women</option>
                                    <option value="first_order">{t('admin.first_order_only')}</option>
                                </select>
                            </div>
                            <label style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '12px', fontFamily: 'var(--font-mono)', color: 'rgba(245,240,232,0.6)' }}>
                                <input type="checkbox" className="admin-toggle" checked={form.active} onChange={e => setForm(f => ({ ...f, active: e.target.checked }))} />
                                {t('admin.active')}
                            </label>
                        </div>
                        <div style={{ display: 'flex', gap: '10px', marginTop: '20px' }}>
                            <button className="admin-btn-gold" onClick={handleSave}>{t('auth.save_changes')}</button>
                            <button className="admin-btn-outline" onClick={() => setShowForm(false)}>{t('auth.cancel')}</button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
