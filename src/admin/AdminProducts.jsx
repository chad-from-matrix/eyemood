import { useState, useEffect } from 'react';
import { useLanguage } from '../context/LanguageContext';
import { fetchAllProducts, saveProduct, deleteProduct, uploadProductImage } from './adminUtils';
import { useToast } from './AdminToast';

export default function AdminProducts() {
    const { t } = useLanguage();
    const toast = useToast();
    const [products, setProducts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState('');
    const [catFilter, setCatFilter] = useState('');
    const [editing, setEditing] = useState(null);
    const [showForm, setShowForm] = useState(false);
    const [confirmDelete, setConfirmDelete] = useState(null);
    const [uploading, setUploading] = useState(false);
    const [errors, setErrors] = useState({});

    const blankForm = {
        name: '', nameAr: '', description: '', descriptionAr: '',
        productType: 'eyeglasses', gender: 'Unisex', frameShape: 'Round', lensType: 'Clear',
        price: '', originalPrice: '', colors: ['#1A1A1A'],
        inStock: true, isNew: false, isBestseller: false, images: [],
    };
    const [form, setForm] = useState(blankForm);

    useEffect(() => { load(); }, []);

    const load = async () => {
        try { setProducts(await fetchAllProducts()); }
        catch { toast('Failed to load products', 'error'); }
        setLoading(false);
    };

    const openNew = () => { setEditing(null); setForm(blankForm); setErrors({}); setShowForm(true); };

    const openEdit = (p) => {
        setEditing(p);
        setForm({
            name: p.name || '', nameAr: p.nameAr || '',
            description: p.description || '', descriptionAr: p.descriptionAr || '',
            productType: p.productType || 'eyeglasses', gender: p.gender || p.category || 'Unisex',
            frameShape: p.frameShape || 'Round',
            lensType: p.lensType || 'Clear', price: p.price || '',
            originalPrice: p.originalPrice || '', colors: p.colors || ['#1A1A1A'],
            inStock: p.inStock !== false, isNew: !!p.isNew, isBestseller: !!p.isBestseller,
            images: p.images || [],
        });
        setErrors({});
        setShowForm(true);
    };

    const validate = () => {
        const e = {};
        if (!form.name.trim()) e.name = true;
        if (!form.price || Number(form.price) <= 0) e.price = true;
        setErrors(e);
        return Object.keys(e).length === 0;
    };

    const handleSave = async () => {
        if (!validate()) return;
        setUploading(true);
        try {
            const data = { ...form, price: Number(form.price) || 0, originalPrice: form.originalPrice ? Number(form.originalPrice) : null };
            if (editing) data.id = editing.id;
            await saveProduct(data);
            toast(editing ? 'Product updated' : 'Product created');
            await load();
            setShowForm(false);
        } catch { toast('Failed to save product', 'error'); }
        setUploading(false);
    };

    const handleDelete = async (id) => {
        try { await deleteProduct(id); toast('Product deleted'); setConfirmDelete(null); await load(); }
        catch { toast('Failed to delete', 'error'); }
    };

    const handleImageUpload = async (e) => {
        const files = Array.from(e.target.files);
        if (files.length === 0) return;
        setUploading(true);
        try {
            const urls = [...form.images];
            for (const file of files) {
                const url = await uploadProductImage(file, editing?.id || 'new_' + Date.now());
                urls.push(url);
            }
            setForm(f => ({ ...f, images: urls }));
        } catch { toast('Image upload failed', 'error'); }
        setUploading(false);
    };

    const filtered = products.filter(p => {
        if (search && !(p.name?.toLowerCase().includes(search.toLowerCase()) || p.nameAr?.includes(search))) return false;
        if (catFilter && (p.productType || '').toLowerCase() !== catFilter.toLowerCase()) return false;
        return true;
    });

    if (loading) return <div className="admin-loading"><div className="admin-spinner" />{t('auth.loading')}</div>;

    return (
        <div>
            <div className="admin-page-header">
                <h1 className="admin-page-title">{t('admin.products')}</h1>
                <button className="admin-btn-gold" onClick={openNew}>+ {t('admin.add_product')}</button>
            </div>

            <div className="admin-search">
                <input className="admin-input" style={{ maxWidth: '280px' }} placeholder={t('admin.search_products')} value={search} onChange={e => setSearch(e.target.value)} />
                <select className="admin-select" style={{ maxWidth: '160px' }} value={catFilter} onChange={e => setCatFilter(e.target.value)}>
                    <option value="">{t('admin.all_categories')}</option>
                    <option value="eyeglasses">{t('admin.cat_eyeglasses')}</option>
                    <option value="sunglasses">{t('admin.cat_sunglasses')}</option>
                    <option value="accessories">{t('admin.cat_accessories')}</option>
                </select>
            </div>

            <div className="admin-table-wrap">
                <table className="admin-table" style={{ minWidth: '640px' }}>
                    <thead>
                        <tr>
                            <th style={{ width: '50px' }}></th>
                            <th>{t('admin.product_name')}</th>
                            <th style={{ width: '90px' }}>{t('admin.category')}</th>
                            <th style={{ width: '130px' }}>{t('admin.price')}</th>
                            <th style={{ width: '90px' }}>{t('admin.stock')}</th>
                            <th style={{ width: '120px' }}>{t('admin.actions')}</th>
                        </tr>
                    </thead>
                    <tbody>
                        {filtered.map(p => (
                            <tr key={p.id}>
                                <td>{p.images?.[0] ? <img src={p.images[0]} alt="" style={{ width: '36px', height: '28px', objectFit: 'cover', borderRadius: '3px' }} onError={e => { e.target.style.display = 'none'; }} /> : <div style={{ width: '36px', height: '28px', background: 'rgba(255,255,255,0.04)', borderRadius: '3px' }} />}</td>
                                <td style={{ color: '#F5F0E8', fontWeight: 500, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', maxWidth: '200px' }}>{p.name}</td>
                                <td>{p.productType || p.category}</td>
                                <td style={{ fontFamily: 'var(--font-mono)', color: '#C9A96E', whiteSpace: 'nowrap' }}>
                                    SAR {p.price}
                                    {p.originalPrice && <span style={{ textDecoration: 'line-through', color: 'rgba(245,240,232,0.3)', marginLeft: '6px', fontSize: '11px' }}>SAR {p.originalPrice}</span>}
                                </td>
                                <td>
                                    <span className="admin-badge" style={{
                                        background: p.inStock !== false ? 'rgba(34,197,94,0.1)' : 'rgba(239,68,68,0.1)',
                                        color: p.inStock !== false ? '#22c55e' : '#ef4444',
                                    }}>{p.inStock !== false ? t('admin.in_stock') : t('admin.out_of_stock')}</span>
                                </td>
                                <td>
                                    <div style={{ display: 'flex', gap: '6px' }}>
                                        <button className="admin-btn-outline" style={{ padding: '4px 10px', fontSize: '10px' }} onClick={() => openEdit(p)}>{t('auth.edit')}</button>
                                        <button className="admin-btn-danger" style={{ padding: '4px 10px', fontSize: '10px' }} onClick={() => setConfirmDelete(p)}>{t('auth.delete')}</button>
                                    </div>
                                </td>
                            </tr>
                        ))}
                        {filtered.length === 0 && <tr><td colSpan={6} style={{ textAlign: 'center', color: 'rgba(245,240,232,0.3)', padding: '24px' }}>{t('admin.no_data')}</td></tr>}
                    </tbody>
                </table>
            </div>

            {/* Delete Confirmation */}
            {confirmDelete && (
                <div className="admin-modal-overlay" onClick={() => setConfirmDelete(null)}>
                    <div className="admin-modal" onClick={e => e.stopPropagation()} style={{ maxWidth: '400px', textAlign: 'center' }}>
                        <h3 style={{ fontFamily: 'var(--font-serif)', fontSize: '18px', color: '#F5F0E8', marginBottom: '12px' }}>{t('admin.confirm_delete')}</h3>
                        <p style={{ color: 'rgba(245,240,232,0.5)', fontSize: '13px', marginBottom: '20px' }}>{confirmDelete.name}</p>
                        <div style={{ display: 'flex', gap: '10px', justifyContent: 'center' }}>
                            <button className="admin-btn-outline" onClick={() => setConfirmDelete(null)}>{t('auth.cancel')}</button>
                            <button className="admin-btn-danger" onClick={() => handleDelete(confirmDelete.id)}>{t('auth.delete')}</button>
                        </div>
                    </div>
                </div>
            )}

            {/* Add/Edit Form */}
            {showForm && (
                <div className="admin-modal-overlay" onClick={() => setShowForm(false)}>
                    <div className="admin-modal" onClick={e => e.stopPropagation()} style={{ maxWidth: '640px' }}>
                        <h3 style={{ fontFamily: 'var(--font-serif)', fontSize: '18px', color: '#F5F0E8', marginBottom: '20px' }}>
                            {editing ? t('admin.edit_product') : t('admin.add_product')}
                        </h3>

                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', marginBottom: '16px' }}>
                            <div>
                                <label className="admin-label">{t('admin.product_name')} (EN) *</label>
                                <input className="admin-input" value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} style={errors.name ? { borderColor: '#ef4444' } : {}} />
                                {errors.name && <span style={{ fontSize: '10px', color: '#ef4444', fontFamily: 'var(--font-mono)' }}>{t('auth.required')}</span>}
                            </div>
                            <div>
                                <label className="admin-label">{t('admin.product_name')} (AR)</label>
                                <input className="admin-input" value={form.nameAr} onChange={e => setForm(f => ({ ...f, nameAr: e.target.value }))} dir="rtl" />
                            </div>
                        </div>

                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', marginBottom: '16px' }}>
                            <div>
                                <label className="admin-label">{t('admin.description')} (EN)</label>
                                <textarea className="admin-input" rows={3} value={form.description} onChange={e => setForm(f => ({ ...f, description: e.target.value }))} />
                            </div>
                            <div>
                                <label className="admin-label">{t('admin.description')} (AR)</label>
                                <textarea className="admin-input" rows={3} value={form.descriptionAr} onChange={e => setForm(f => ({ ...f, descriptionAr: e.target.value }))} dir="rtl" />
                            </div>
                        </div>

                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr 1fr', gap: '12px', marginBottom: '16px' }}>
                            <div>
                                <label className="admin-label">{t('admin.product_type')}</label>
                                <select className="admin-select" value={form.productType} onChange={e => setForm(f => ({ ...f, productType: e.target.value }))}>
                                    <option value="eyeglasses">{t('admin.cat_eyeglasses')}</option>
                                    <option value="sunglasses">{t('admin.cat_sunglasses')}</option>
                                    <option value="accessories">{t('admin.cat_accessories')}</option>
                                </select>
                            </div>
                            <div>
                                <label className="admin-label">{t('admin.gender')}</label>
                                <select className="admin-select" value={form.gender} onChange={e => setForm(f => ({ ...f, gender: e.target.value }))}>
                                    <option value="Men">{t('admin.cat_men')}</option><option value="Women">{t('admin.cat_women')}</option><option value="Unisex">{t('admin.cat_unisex')}</option>
                                </select>
                            </div>
                            <div>
                                <label className="admin-label">{t('admin.frame_shape')}</label>
                                <select className="admin-select" value={form.frameShape} onChange={e => setForm(f => ({ ...f, frameShape: e.target.value }))}>
                                    <option>Round</option><option>Square</option><option>Cat-Eye</option><option>Aviator</option><option>Rectangular</option><option>Oval</option><option>Wayfarer</option><option>Shield</option><option>Wrap</option>
                                </select>
                            </div>
                            <div>
                                <label className="admin-label">{t('admin.lens_type')}</label>
                                <select className="admin-select" value={form.lensType} onChange={e => setForm(f => ({ ...f, lensType: e.target.value }))}>
                                    <option>Clear</option><option>Tinted</option><option>Photochromic</option><option>Anti-Reflective</option><option>Blue Light Block</option>
                                </select>
                            </div>
                        </div>

                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', marginBottom: '16px' }}>
                            <div>
                                <label className="admin-label">{t('admin.price')} (SAR) *</label>
                                <input className="admin-input" type="number" value={form.price} onChange={e => setForm(f => ({ ...f, price: e.target.value }))} style={errors.price ? { borderColor: '#ef4444' } : {}} />
                                {errors.price && <span style={{ fontSize: '10px', color: '#ef4444', fontFamily: 'var(--font-mono)' }}>{t('auth.required')}</span>}
                            </div>
                            <div>
                                <label className="admin-label">{t('admin.sale_price')} (SAR)</label>
                                <input className="admin-input" type="number" value={form.originalPrice} onChange={e => setForm(f => ({ ...f, originalPrice: e.target.value }))} placeholder={t('admin.optional')} />
                            </div>
                        </div>

                        {/* Colors */}
                        <div style={{ marginBottom: '16px' }}>
                            <label className="admin-label">{t('admin.colors')}</label>
                            <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', alignItems: 'center' }}>
                                {form.colors.map((c, i) => (
                                    <div key={i} style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                                        <input type="color" value={c} onChange={e => {
                                            const next = [...form.colors]; next[i] = e.target.value;
                                            setForm(f => ({ ...f, colors: next }));
                                        }} style={{ width: '32px', height: '28px', border: 'none', background: 'none' }} />
                                        {form.colors.length > 1 && <button onClick={() => setForm(f => ({ ...f, colors: f.colors.filter((_, j) => j !== i) }))} style={{ background: 'none', border: 'none', color: '#ef4444', fontSize: '14px' }}>×</button>}
                                    </div>
                                ))}
                                <button onClick={() => setForm(f => ({ ...f, colors: [...f.colors, '#888888'] }))} className="admin-btn-outline" style={{ padding: '4px 8px', fontSize: '10px' }}>+</button>
                            </div>
                        </div>

                        {/* Toggles */}
                        <div style={{ display: 'flex', gap: '24px', flexWrap: 'wrap', marginBottom: '16px' }}>
                            {[['inStock', t('admin.in_stock')], ['isNew', t('admin.is_new')], ['isBestseller', t('admin.is_bestseller')]].map(([key, label]) => (
                                <label key={key} style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '12px', fontFamily: 'var(--font-mono)', color: 'rgba(245,240,232,0.6)' }}>
                                    <input type="checkbox" className="admin-toggle" checked={form[key]} onChange={e => setForm(f => ({ ...f, [key]: e.target.checked }))} />
                                    {label}
                                </label>
                            ))}
                        </div>

                        {/* Image Upload */}
                        <div style={{ marginBottom: '20px' }}>
                            <label className="admin-label">{t('admin.images')}</label>
                            <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', marginBottom: '8px' }}>
                                {form.images.map((url, i) => (
                                    <div key={i} style={{ position: 'relative' }}>
                                        <img src={url} alt="" style={{ width: '60px', height: '48px', objectFit: 'cover', borderRadius: '4px' }} onError={e => { e.target.style.opacity = '0.3'; }} />
                                        <button onClick={() => setForm(f => ({ ...f, images: f.images.filter((_, j) => j !== i) }))}
                                            style={{ position: 'absolute', top: '-4px', right: '-4px', width: '16px', height: '16px', background: '#ef4444', color: '#fff', border: 'none', borderRadius: '50%', fontSize: '10px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>×</button>
                                    </div>
                                ))}
                            </div>
                            <input type="file" accept="image/*" multiple onChange={handleImageUpload} style={{ fontSize: '12px', color: 'rgba(245,240,232,0.5)' }} />
                            {uploading && <p style={{ fontSize: '11px', color: '#C9A96E', marginTop: '4px', display: 'flex', alignItems: 'center', gap: '6px' }}><span className="admin-spinner" style={{ width: '12px', height: '12px' }} />{t('admin.uploading')}</p>}
                        </div>

                        <div style={{ display: 'flex', gap: '10px' }}>
                            <button className="admin-btn-gold" onClick={handleSave} disabled={uploading}>{t('auth.save_changes')}</button>
                            <button className="admin-btn-outline" onClick={() => setShowForm(false)}>{t('auth.cancel')}</button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
