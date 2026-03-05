import { useState, useEffect } from 'react';
import { useLanguage } from '../context/LanguageContext';
import { fetchOffers, saveOffer, deleteOffer } from './adminUtils';
import { useToast } from './AdminToast';

export default function AdminOffers() {
    const { t } = useLanguage();
    const toast = useToast();
    const [offers, setOffers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showForm, setShowForm] = useState(false);
    const [editing, setEditing] = useState(null);
    const [form, setForm] = useState({
        textEn: '', textAr: '', bgColor: '#C9A96E', textColor: '#0A0A0A',
        startDate: '', endDate: '', active: true,
    });

    useEffect(() => { load(); }, []);
    const load = async () => {
        try { setOffers(await fetchOffers()); }
        catch { toast('Failed to load offers', 'error'); }
        setLoading(false);
    };

    const openNew = () => {
        setEditing(null);
        setForm({ textEn: '', textAr: '', bgColor: '#C9A96E', textColor: '#0A0A0A', startDate: '', endDate: '', active: true });
        setShowForm(true);
    };

    const openEdit = (o) => {
        setEditing(o);
        setForm({ textEn: o.textEn || '', textAr: o.textAr || '', bgColor: o.bgColor || '#C9A96E', textColor: o.textColor || '#0A0A0A', startDate: o.startDate || '', endDate: o.endDate || '', active: o.active !== false });
        setShowForm(true);
    };

    const handleSave = async () => {
        if (!form.textEn.trim()) { toast('English text is required', 'error'); return; }
        try {
            const data = { ...form };
            if (editing) data.id = editing.id;
            await saveOffer(data);
            toast(editing ? 'Offer updated' : 'Offer created');
            await load();
            setShowForm(false);
        } catch { toast('Failed to save offer', 'error'); }
    };

    const handleDelete = async (id) => {
        try { await deleteOffer(id); toast('Offer deleted'); await load(); }
        catch { toast('Failed to delete', 'error'); }
    };

    const handleToggle = async (o) => {
        try { await saveOffer({ ...o, active: !o.active }); toast(o.active ? 'Offer deactivated' : 'Offer activated'); await load(); }
        catch { toast('Failed to toggle', 'error'); }
    };

    const fmtDate = (d) => d ? new Date(d + 'T00:00:00').toLocaleDateString('en-GB', { day: 'numeric', month: 'short' }) : '—';

    if (loading) return <div className="admin-loading"><div className="admin-spinner" />{t('auth.loading')}</div>;

    return (
        <div>
            <div className="admin-page-header">
                <h1 className="admin-page-title">{t('admin.offers')}</h1>
                <button className="admin-btn-gold" onClick={openNew}>+ {t('admin.add_offer')}</button>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                {offers.map(o => (
                    <div key={o.id} className="admin-stat-card" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '12px' }}>
                        <div style={{ flex: 1 }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '4px' }}>
                                <div style={{ width: '28px', height: '16px', borderRadius: '3px', background: o.bgColor || '#C9A96E', border: '1px solid rgba(255,255,255,0.1)' }} />
                                <span style={{ color: '#F5F0E8', fontSize: '14px', fontWeight: 500 }}>{o.textEn || '—'}</span>
                                {!o.active && <span className="admin-badge" style={{ background: 'rgba(239,68,68,0.1)', color: '#ef4444' }}>Inactive</span>}
                            </div>
                            <p style={{ color: 'rgba(245,240,232,0.4)', fontSize: '12px', fontFamily: 'var(--font-mono)' }}>
                                {fmtDate(o.startDate)} → {fmtDate(o.endDate)}
                            </p>
                        </div>
                        <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                            <input type="checkbox" className="admin-toggle" checked={o.active !== false} onChange={() => handleToggle(o)} />
                            <button className="admin-btn-outline" style={{ padding: '4px 10px', fontSize: '10px' }} onClick={() => openEdit(o)}>{t('auth.edit')}</button>
                            <button className="admin-btn-danger" style={{ padding: '4px 10px', fontSize: '10px' }} onClick={() => handleDelete(o.id)}>{t('auth.delete')}</button>
                        </div>
                    </div>
                ))}
                {offers.length === 0 && <p style={{ color: 'rgba(245,240,232,0.3)', fontSize: '12px', textAlign: 'center', padding: '24px' }}>{t('admin.no_data')}</p>}
            </div>

            {showForm && (
                <div className="admin-modal-overlay" onClick={() => setShowForm(false)}>
                    <div className="admin-modal" onClick={e => e.stopPropagation()} style={{ maxWidth: '480px' }}>
                        <h3 style={{ fontFamily: 'var(--font-serif)', fontSize: '18px', color: '#F5F0E8', marginBottom: '20px' }}>
                            {editing ? t('admin.edit_offer') : t('admin.add_offer')}
                        </h3>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                            <div><label className="admin-label">{t('admin.text_en')} *</label><input className="admin-input" value={form.textEn} onChange={e => setForm(f => ({ ...f, textEn: e.target.value }))} placeholder="Eid Special — 20% off all frames!" /></div>
                            <div><label className="admin-label">{t('admin.text_ar')}</label><input className="admin-input" value={form.textAr} onChange={e => setForm(f => ({ ...f, textAr: e.target.value }))} dir="rtl" placeholder="عرض العيد — خصم 20% على جميع الإطارات!" /></div>

                            {/* Preview */}
                            <div style={{ padding: '10px 16px', background: form.bgColor, color: form.textColor, textAlign: 'center', fontSize: '12px', fontFamily: 'var(--font-mono)', letterSpacing: '0.05em', borderRadius: '4px' }}>
                                {form.textEn || 'Preview'}
                            </div>

                            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                                <div><label className="admin-label">{t('admin.bg_color')}</label><div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}><input type="color" value={form.bgColor} onChange={e => setForm(f => ({ ...f, bgColor: e.target.value }))} style={{ width: '36px', height: '28px', border: 'none' }} /><input className="admin-input" value={form.bgColor} onChange={e => setForm(f => ({ ...f, bgColor: e.target.value }))} style={{ flex: 1 }} /></div></div>
                                <div><label className="admin-label">{t('admin.text_color')}</label><div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}><input type="color" value={form.textColor} onChange={e => setForm(f => ({ ...f, textColor: e.target.value }))} style={{ width: '36px', height: '28px', border: 'none' }} /><input className="admin-input" value={form.textColor} onChange={e => setForm(f => ({ ...f, textColor: e.target.value }))} style={{ flex: 1 }} /></div></div>
                            </div>
                            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                                <div><label className="admin-label">{t('admin.start_date')}</label><input className="admin-input" type="date" value={form.startDate} onChange={e => setForm(f => ({ ...f, startDate: e.target.value }))} /></div>
                                <div><label className="admin-label">{t('admin.end_date')}</label><input className="admin-input" type="date" value={form.endDate} onChange={e => setForm(f => ({ ...f, endDate: e.target.value }))} /></div>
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
