import { useState, useEffect } from 'react';
import { useLanguage } from '../context/LanguageContext';
import { fetchLensPackages, saveLensPackage, deleteLensPackage } from './adminUtils';
import { useToast } from './AdminToast';

export default function AdminLenses() {
    const { t } = useLanguage();
    const toast = useToast();
    const [packages, setPackages] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showForm, setShowForm] = useState(false);
    const [editing, setEditing] = useState(null);
    const [form, setForm] = useState({
        nameEn: '', nameAr: '', descEn: '', descAr: '',
        price: '', displayOrder: 0, active: true, forZeroPower: false,
    });

    useEffect(() => { load(); }, []);
    const load = async () => {
        try { setPackages((await fetchLensPackages()).sort((a, b) => (a.displayOrder || 0) - (b.displayOrder || 0))); }
        catch { toast('Failed to load lens packages', 'error'); }
        setLoading(false);
    };

    const openNew = () => {
        setEditing(null);
        setForm({ nameEn: '', nameAr: '', descEn: '', descAr: '', price: '', displayOrder: packages.length, active: true, forZeroPower: false });
        setShowForm(true);
    };

    const openEdit = (p) => {
        setEditing(p);
        setForm({ nameEn: p.nameEn || '', nameAr: p.nameAr || '', descEn: p.descEn || '', descAr: p.descAr || '', price: p.price ?? '', displayOrder: p.displayOrder ?? 0, active: p.active !== false, forZeroPower: !!p.forZeroPower });
        setShowForm(true);
    };

    const handleSave = async () => {
        if (!form.nameEn.trim()) { toast('English name is required', 'error'); return; }
        try {
            const data = { ...form, price: Number(form.price) || 0, displayOrder: Number(form.displayOrder) || 0 };
            if (editing) data.id = editing.id;
            await saveLensPackage(data);
            toast(editing ? 'Lens package updated' : 'Lens package created');
            await load();
            setShowForm(false);
        } catch { toast('Failed to save lens package', 'error'); }
    };

    const handleDelete = async (id) => {
        try { await deleteLensPackage(id); toast('Lens package deleted'); await load(); }
        catch { toast('Failed to delete', 'error'); }
    };

    if (loading) return <div className="admin-loading"><div className="admin-spinner" />{t('auth.loading')}</div>;

    return (
        <div>
            <div className="admin-page-header">
                <h1 className="admin-page-title">{t('admin.lenses')}</h1>
                <button className="admin-btn-gold" onClick={openNew}>+ {t('admin.add_lens')}</button>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                {packages.map(p => (
                    <div key={p.id} className="admin-stat-card" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '10px' }}>
                        <div style={{ flex: 1 }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '2px' }}>
                                <span style={{ fontFamily: 'var(--font-mono)', fontSize: '10px', color: 'rgba(245,240,232,0.25)', width: '18px' }}>#{p.displayOrder}</span>
                                <span style={{ color: '#F5F0E8', fontSize: '14px', fontWeight: 500 }}>{p.nameEn || '—'}</span>
                                {!p.active && <span className="admin-badge" style={{ background: 'rgba(239,68,68,0.1)', color: '#ef4444' }}>Inactive</span>}
                                {p.forZeroPower && <span className="admin-badge" style={{ background: 'rgba(59,130,246,0.1)', color: '#3b82f6' }}>Zero Power</span>}
                            </div>
                            <p style={{ color: 'rgba(245,240,232,0.3)', fontSize: '12px', marginLeft: '26px' }}>{p.descEn || ''}</p>
                        </div>
                        <span style={{ fontFamily: 'var(--font-mono)', color: '#C9A96E', fontWeight: 600 }}>
                            {p.price === 0 ? 'FREE' : `SAR ${p.price}`}
                        </span>
                        <div style={{ display: 'flex', gap: '6px' }}>
                            <button className="admin-btn-outline" style={{ padding: '4px 10px', fontSize: '10px' }} onClick={() => openEdit(p)}>{t('auth.edit')}</button>
                            <button className="admin-btn-danger" style={{ padding: '4px 10px', fontSize: '10px' }} onClick={() => handleDelete(p.id)}>{t('auth.delete')}</button>
                        </div>
                    </div>
                ))}
                {packages.length === 0 && <p style={{ color: 'rgba(245,240,232,0.3)', fontSize: '12px', textAlign: 'center', padding: '24px' }}>{t('admin.no_data')}</p>}
            </div>

            {showForm && (
                <div className="admin-modal-overlay" onClick={() => setShowForm(false)}>
                    <div className="admin-modal" onClick={e => e.stopPropagation()} style={{ maxWidth: '480px' }}>
                        <h3 style={{ fontFamily: 'var(--font-serif)', fontSize: '18px', color: '#F5F0E8', marginBottom: '20px' }}>
                            {editing ? t('admin.edit_lens') : t('admin.add_lens')}
                        </h3>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                                <div><label className="admin-label">{t('admin.name')} (EN) *</label><input className="admin-input" value={form.nameEn} onChange={e => setForm(f => ({ ...f, nameEn: e.target.value }))} /></div>
                                <div><label className="admin-label">{t('admin.name')} (AR)</label><input className="admin-input" value={form.nameAr} onChange={e => setForm(f => ({ ...f, nameAr: e.target.value }))} dir="rtl" /></div>
                            </div>
                            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                                <div><label className="admin-label">{t('admin.description')} (EN)</label><textarea className="admin-input" rows={2} value={form.descEn} onChange={e => setForm(f => ({ ...f, descEn: e.target.value }))} /></div>
                                <div><label className="admin-label">{t('admin.description')} (AR)</label><textarea className="admin-input" rows={2} value={form.descAr} onChange={e => setForm(f => ({ ...f, descAr: e.target.value }))} dir="rtl" /></div>
                            </div>
                            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                                <div><label className="admin-label">{t('admin.price')} (SAR)</label><input className="admin-input" type="number" value={form.price} onChange={e => setForm(f => ({ ...f, price: e.target.value }))} placeholder="0 = Free" /></div>
                                <div><label className="admin-label">{t('admin.display_order')}</label><input className="admin-input" type="number" value={form.displayOrder} onChange={e => setForm(f => ({ ...f, displayOrder: e.target.value }))} /></div>
                            </div>
                            <div style={{ display: 'flex', gap: '24px', flexWrap: 'wrap' }}>
                                <label style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '12px', fontFamily: 'var(--font-mono)', color: 'rgba(245,240,232,0.6)' }}>
                                    <input type="checkbox" className="admin-toggle" checked={form.active} onChange={e => setForm(f => ({ ...f, active: e.target.checked }))} />
                                    {t('admin.active')}
                                </label>
                                <label style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '12px', fontFamily: 'var(--font-mono)', color: 'rgba(245,240,232,0.6)' }}>
                                    <input type="checkbox" className="admin-toggle" checked={form.forZeroPower} onChange={e => setForm(f => ({ ...f, forZeroPower: e.target.checked }))} />
                                    {t('admin.for_zero_power')}
                                </label>
                            </div>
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
