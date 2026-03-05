import { useState, useEffect, useCallback } from 'react';
import { useCartPopup } from '../context/CartPopupContext';
import { useCart } from '../context/CartContext';
import { useLanguage } from '../context/LanguageContext';
import { useAuth } from '../context/AuthContext';
import { savePrescription, loadPrescriptions } from '../utils/firebaseUtils';

// Generate SPH options: -10.00 to +6.00 in steps of 0.25
function generateSphOptions() {
    const opts = [];
    for (let v = -10; v <= 6; v += 0.25) {
        const label = v > 0 ? `+${v.toFixed(2)}` : v.toFixed(2);
        opts.push({ value: v, label });
    }
    return opts;
}

// Generate CYL options: -4.00 to 0.00 in steps of 0.25
function generateCylOptions() {
    const opts = [];
    for (let v = -4; v <= 0; v += 0.25) {
        opts.push({ value: v, label: v.toFixed(2) });
    }
    return opts;
}

const SPH_OPTIONS = generateSphOptions();
const CYL_OPTIONS = generateCylOptions();

const POWER_TYPES = [
    { id: 'with_power', titleKey: 'lens.with_power', subtitleKey: 'lens.with_power_desc', badge: 'lens.badge_most_common', badgeColor: '#C9A96E' },
    { id: 'zero_power', titleKey: 'lens.zero_power', subtitleKey: 'lens.zero_power_desc', badge: 'lens.badge_blu_screen', badgeColor: '#6EA5C9' },
    { id: 'reading_power', titleKey: 'lens.reading_power', subtitleKey: 'lens.reading_power_desc' },
    { id: 'progressive', titleKey: 'lens.progressive', subtitleKey: 'lens.progressive_desc' },
    { id: 'frame_only', titleKey: 'lens.frame_only', subtitleKey: 'lens.frame_only_desc' },
];

const ALL_LENS_PACKAGES = [
    { id: 'basic_clear', nameKey: 'lens.pkg_basic_name', descKey: 'lens.pkg_basic_desc', price: 0, forZeroPower: true },
    { id: 'japanese', nameKey: 'lens.pkg_japanese_name', descKey: 'lens.pkg_japanese_desc', price: 150, forZeroPower: false },
    { id: 'german_blue', nameKey: 'lens.pkg_german_blue_name', descKey: 'lens.pkg_german_blue_desc', price: 200, forZeroPower: true },
    { id: 'japanese_blue_pro', nameKey: 'lens.pkg_japanese_blue_name', descKey: 'lens.pkg_japanese_blue_desc', price: 280, forZeroPower: true },
    { id: 'photochromic', nameKey: 'lens.pkg_photochromic_name', descKey: 'lens.pkg_photochromic_desc', price: 320, forZeroPower: false },
];

// Glasses icon SVG for power type cards
function GlassesIcon() {
    return (
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.2" style={{ flexShrink: 0 }}>
            <circle cx="7" cy="15" r="4" />
            <circle cx="17" cy="15" r="4" />
            <path d="M11 15h2" />
            <path d="M3 15V8a2 2 0 0 1 2-2" />
            <path d="M21 15V8a2 2 0 0 0-2-2" />
        </svg>
    );
}

function ArrowIcon({ isRTL }) {
    return (
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" style={{ flexShrink: 0, transform: isRTL ? 'rotate(180deg)' : 'none' }}>
            <path d="M9 18l6-6-6-6" />
        </svg>
    );
}

function StepIndicator({ current, total, t }) {
    const labels = [t('lens.step1_label'), t('lens.step2_label'), t('lens.step3_label')];
    return (
        <div style={{ display: 'flex', justifyContent: 'center', gap: '8px', alignItems: 'center', marginBottom: '24px' }}>
            {Array.from({ length: total }).map((_, i) => (
                <div key={i} style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <div style={{
                        width: '28px', height: '28px', borderRadius: '50%',
                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                        fontSize: '12px', fontWeight: 600,
                        fontFamily: 'var(--font-mono, monospace)',
                        background: i < current ? '#C9A96E' : i === current ? 'transparent' : 'transparent',
                        border: `1.5px solid ${i <= current ? '#C9A96E' : 'rgba(245,240,232,0.15)'}`,
                        color: i < current ? '#0A0A0A' : i === current ? '#C9A96E' : 'rgba(245,240,232,0.3)',
                        transition: 'all 0.3s ease',
                    }}>
                        {i < current ? '✓' : i + 1}
                    </div>
                    <span style={{
                        fontSize: '10px', fontFamily: 'var(--font-mono, monospace)',
                        letterSpacing: '0.1em', textTransform: 'uppercase',
                        color: i === current ? '#F5F0E8' : 'rgba(245,240,232,0.3)',
                        display: 'none', // hide on mobile
                    }} className="hidden md:inline">{labels[i]}</span>
                    {i < total - 1 && (
                        <div style={{
                            width: '32px', height: '1px',
                            background: i < current ? '#C9A96E' : 'rgba(245,240,232,0.1)',
                            transition: 'background 0.3s ease',
                        }} />
                    )}
                </div>
            ))}
        </div>
    );
}

function SelectDropdown({ value, onChange, options, style }) {
    return (
        <select
            value={value}
            onChange={(e) => onChange(parseFloat(e.target.value))}
            style={{
                background: 'rgba(255,255,255,0.05)',
                border: '1px solid rgba(255,255,255,0.1)',
                color: '#F5F0E8',
                padding: '8px 10px',
                fontSize: '13px',
                fontFamily: 'var(--font-mono, monospace)',
                borderRadius: '4px',
                outline: 'none',
                cursor: 'pointer',
                width: '100%',
                ...style,
            }}
        >
            <option value="" style={{ background: '#1a1a1a' }}>—</option>
            {options.map((opt) => (
                <option key={opt.value} value={opt.value} style={{ background: '#1a1a1a' }}>
                    {opt.label}
                </option>
            ))}
        </select>
    );
}

export default function LensSelectionModal() {
    const { lensModalOpen, lensModalProduct, closeLensModal, showPopup } = useCartPopup();
    const { addItem } = useCart();
    const { t, language } = useLanguage();
    const { user } = useAuth();
    const isRTL = language === 'ar';

    const [step, setStep] = useState(0);
    const [slideDir, setSlideDir] = useState('right'); // 'right' = forward, 'left' = backward
    const [animating, setAnimating] = useState(false);

    // Selections
    const [selectedPower, setSelectedPower] = useState(null);
    const [selectedLens, setSelectedLens] = useState(null);
    const [samePower, setSamePower] = useState(false);
    const [hasCylindrical, setHasCylindrical] = useState(false);
    const [leftSph, setLeftSph] = useState('');
    const [rightSph, setRightSph] = useState('');
    const [leftCyl, setLeftCyl] = useState('');
    const [rightCyl, setRightCyl] = useState('');
    const [leftAxis, setLeftAxis] = useState('');
    const [rightAxis, setRightAxis] = useState('');
    const [rxName, setRxName] = useState('');
    const [savedRxList, setSavedRxList] = useState([]);
    const [showSavedRx, setShowSavedRx] = useState(false);

    // Reset on open
    useEffect(() => {
        if (lensModalOpen) {
            setStep(0);
            setSelectedPower(null);
            setSelectedLens(null);
            setSamePower(false);
            setHasCylindrical(false);
            setLeftSph(''); setRightSph('');
            setLeftCyl(''); setRightCyl('');
            setLeftAxis(''); setRightAxis('');
            setRxName('');
            setShowSavedRx(false);
            document.body.style.overflow = 'hidden';
            // Load saved prescriptions if logged in
            if (user) {
                loadPrescriptions(user.uid).then(list => setSavedRxList(list || [])).catch(() => { });
            }
        } else {
            document.body.style.overflow = '';
        }
        return () => { document.body.style.overflow = ''; };
    }, [lensModalOpen]);

    // Sync same-power
    useEffect(() => {
        if (samePower) {
            setRightSph(leftSph);
            setRightCyl(leftCyl);
            setRightAxis(leftAxis);
        }
    }, [samePower, leftSph, leftCyl, leftAxis]);

    const goToStep = useCallback((nextStep) => {
        setSlideDir(nextStep > step ? 'right' : 'left');
        setAnimating(true);
        setTimeout(() => {
            setStep(nextStep);
            setAnimating(false);
        }, 250);
    }, [step]);

    const needsPrescription = selectedPower === 'with_power' || selectedPower === 'reading_power' || selectedPower === 'progressive';

    const totalSteps = needsPrescription ? 3 : (selectedPower === 'frame_only' ? 1 : 2);

    const handlePowerSelect = (powerId) => {
        setSelectedPower(powerId);
        if (powerId === 'frame_only') {
            // Skip everything, add directly
            const lensData = { powerType: 'frame_only', powerTypeLabel: t('lens.frame_only'), lensPackage: null, lensPrice: 0, prescription: null };
            addItem({ ...lensModalProduct, lensData });
            showPopup(lensModalProduct.name);
            closeLensModal();
        } else {
            setTimeout(() => goToStep(1), 200);
        }
    };

    const handleLensNext = () => {
        if (needsPrescription) {
            goToStep(2);
        } else {
            // Zero power: skip prescription
            finishAndAdd();
        }
    };

    const finishAndAdd = () => {
        const lensPackage = ALL_LENS_PACKAGES.find(l => l.id === selectedLens);
        const lensData = {
            powerType: selectedPower,
            powerTypeLabel: t(`lens.${selectedPower}`),
            lensPackage: lensPackage ? t(lensPackage.nameKey) : null,
            lensPrice: lensPackage ? lensPackage.price : 0,
            prescription: needsPrescription ? {
                leftSph: leftSph !== '' ? leftSph : null,
                rightSph: rightSph !== '' ? rightSph : null,
                leftCyl: hasCylindrical && leftCyl !== '' ? leftCyl : null,
                rightCyl: hasCylindrical && rightCyl !== '' ? rightCyl : null,
                leftAxis: hasCylindrical && leftAxis !== '' ? leftAxis : null,
                rightAxis: hasCylindrical && rightAxis !== '' ? rightAxis : null,
                name: rxName || null,
            } : null,
        };

        const itemPrice = lensModalProduct.price + (lensData.lensPrice || 0);
        addItem({ ...lensModalProduct, price: itemPrice, lensData });
        showPopup(lensModalProduct.name);
        // Save prescription to Firestore if logged in and has prescription data
        if (user && lensData.prescription) {
            savePrescription(user.uid, lensData.prescription).catch(() => { });
        }
        closeLensModal();
    };

    if (!lensModalOpen || !lensModalProduct) return null;

    const lensPackages = selectedPower === 'zero_power'
        ? ALL_LENS_PACKAGES.filter(l => l.forZeroPower)
        : ALL_LENS_PACKAGES;

    // Shared styles
    const cardBase = {
        background: 'rgba(255,255,255,0.03)',
        border: '1px solid rgba(255,255,255,0.08)',
        borderRadius: '6px',
        padding: '14px 16px',
        cursor: 'pointer',
        transition: 'all 0.2s ease',
        display: 'flex',
        alignItems: 'center',
        gap: '12px',
        width: '100%',
        textAlign: isRTL ? 'right' : 'left',
    };

    const cardSelected = {
        ...cardBase,
        border: '1.5px solid #C9A96E',
        background: 'rgba(201,169,110,0.06)',
    };

    const goldBtnStyle = {
        width: '100%',
        padding: '14px',
        background: '#C9A96E',
        color: '#0A0A0A',
        border: 'none',
        fontSize: '12px',
        fontFamily: 'var(--font-mono, monospace)',
        letterSpacing: '0.15em',
        textTransform: 'uppercase',
        fontWeight: 600,
        cursor: 'pointer',
        borderRadius: '4px',
        transition: 'background 0.2s ease',
    };

    const backBtnStyle = {
        width: '100%',
        padding: '12px',
        background: 'transparent',
        color: 'rgba(245,240,232,0.5)',
        border: '1px solid rgba(255,255,255,0.08)',
        fontSize: '12px',
        fontFamily: 'var(--font-mono, monospace)',
        letterSpacing: '0.1em',
        textTransform: 'uppercase',
        cursor: 'pointer',
        borderRadius: '4px',
        transition: 'all 0.2s ease',
    };

    const slideTransform = animating
        ? (slideDir === 'right'
            ? (isRTL ? 'translateX(40px)' : 'translateX(-40px)')
            : (isRTL ? 'translateX(-40px)' : 'translateX(40px)'))
        : 'translateX(0)';

    return (
        <>
            {/* Backdrop */}
            <div
                onClick={closeLensModal}
                style={{
                    position: 'fixed', inset: 0, zIndex: 9990,
                    background: 'rgba(0,0,0,0.7)',
                    backdropFilter: 'blur(4px)',
                    transition: 'opacity 0.3s ease',
                }}
            />

            {/* Modal */}
            <div
                dir={isRTL ? 'rtl' : 'ltr'}
                style={{
                    position: 'fixed', zIndex: 9991,
                    // mobile: full screen
                    inset: 0,
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                }}
            >
                <div
                    style={{
                        background: '#111111',
                        width: '100%', height: '100%',
                        maxWidth: '560px',
                        maxHeight: '90vh',
                        overflowY: 'auto',
                        display: 'flex', flexDirection: 'column',
                        position: 'relative',
                        borderRadius: typeof window !== 'undefined' && window.innerWidth >= 768 ? '8px' : '0',
                        border: typeof window !== 'undefined' && window.innerWidth >= 768 ? '1px solid rgba(255,255,255,0.06)' : 'none',
                    }}
                    className="lens-modal-container"
                >
                    {/* Header */}
                    <div style={{
                        padding: '20px 24px 12px',
                        display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                        borderBottom: '1px solid rgba(255,255,255,0.06)',
                    }}>
                        <span style={{
                            fontFamily: 'var(--font-serif, Georgia, serif)',
                            fontSize: '18px',
                            letterSpacing: '0.15em',
                            color: '#F5F0E8',
                            fontWeight: 300,
                        }}>
                            EYEMOOD
                        </span>
                        <button
                            onClick={closeLensModal}
                            style={{
                                background: 'none', border: 'none', cursor: 'pointer',
                                color: 'rgba(245,240,232,0.4)', padding: '4px',
                                transition: 'color 0.2s',
                            }}
                            onMouseEnter={(e) => e.currentTarget.style.color = '#F5F0E8'}
                            onMouseLeave={(e) => e.currentTarget.style.color = 'rgba(245,240,232,0.4)'}
                            aria-label="Close"
                        >
                            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                <line x1="18" y1="6" x2="6" y2="18" />
                                <line x1="6" y1="6" x2="18" y2="18" />
                            </svg>
                        </button>
                    </div>

                    {/* Content */}
                    <div style={{
                        padding: '20px 24px 24px',
                        flex: 1,
                        overflowY: 'auto',
                        transform: slideTransform,
                        opacity: animating ? 0.3 : 1,
                        transition: 'transform 0.25s ease, opacity 0.2s ease',
                    }}>
                        <StepIndicator current={step} total={totalSteps > 1 ? totalSteps : (needsPrescription ? 3 : 2)} t={t} />

                        {/* STEP 0: Power Type */}
                        {step === 0 && (
                            <div>
                                <h3 style={{
                                    fontFamily: 'var(--font-serif, Georgia, serif)',
                                    fontSize: '22px', color: '#F5F0E8',
                                    marginBottom: '20px', fontWeight: 400,
                                    textAlign: 'center',
                                }}>
                                    {t('lens.select_power_type')}
                                </h3>

                                <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                                    {POWER_TYPES.map((pt) => (
                                        <button
                                            key={pt.id}
                                            onClick={() => handlePowerSelect(pt.id)}
                                            style={selectedPower === pt.id ? cardSelected : cardBase}
                                            onMouseEnter={(e) => {
                                                if (selectedPower !== pt.id)
                                                    e.currentTarget.style.borderColor = 'rgba(201,169,110,0.4)';
                                            }}
                                            onMouseLeave={(e) => {
                                                if (selectedPower !== pt.id)
                                                    e.currentTarget.style.borderColor = 'rgba(255,255,255,0.08)';
                                            }}
                                        >
                                            <div style={{ color: '#C9A96E' }}>
                                                <GlassesIcon />
                                            </div>
                                            <div style={{ flex: 1, minWidth: 0 }}>
                                                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                                                    <span style={{
                                                        color: '#F5F0E8', fontSize: '14px',
                                                        fontFamily: 'var(--font-sans, Inter, sans-serif)',
                                                        fontWeight: 500,
                                                    }}>
                                                        {t(pt.titleKey)}
                                                    </span>
                                                    {pt.badge && (
                                                        <span style={{
                                                            fontSize: '9px',
                                                            fontFamily: 'var(--font-mono, monospace)',
                                                            letterSpacing: '0.05em',
                                                            textTransform: 'uppercase',
                                                            padding: '2px 6px',
                                                            borderRadius: '3px',
                                                            background: `${pt.badgeColor}20`,
                                                            color: pt.badgeColor,
                                                            fontWeight: 600,
                                                            whiteSpace: 'nowrap',
                                                        }}>
                                                            {t(pt.badge)}
                                                        </span>
                                                    )}
                                                </div>
                                                <p style={{
                                                    color: 'rgba(245,240,232,0.4)', fontSize: '12px',
                                                    fontFamily: 'var(--font-sans, Inter, sans-serif)',
                                                    margin: '3px 0 0', lineHeight: '1.4',
                                                }}>
                                                    {t(pt.subtitleKey)}
                                                </p>
                                            </div>
                                            <ArrowIcon isRTL={isRTL} />
                                        </button>
                                    ))}
                                </div>
                            </div>
                        )}

                        {/* STEP 1: Lens Package */}
                        {step === 1 && (
                            <div>
                                <h3 style={{
                                    fontFamily: 'var(--font-serif, Georgia, serif)',
                                    fontSize: '22px', color: '#F5F0E8',
                                    marginBottom: '20px', fontWeight: 400,
                                    textAlign: 'center',
                                }}>
                                    {t('lens.choose_lens')}
                                </h3>

                                <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', marginBottom: '20px' }}>
                                    {lensPackages.map((pkg) => (
                                        <button
                                            key={pkg.id}
                                            onClick={() => setSelectedLens(pkg.id)}
                                            style={selectedLens === pkg.id ? cardSelected : cardBase}
                                            onMouseEnter={(e) => {
                                                if (selectedLens !== pkg.id)
                                                    e.currentTarget.style.borderColor = 'rgba(201,169,110,0.4)';
                                            }}
                                            onMouseLeave={(e) => {
                                                if (selectedLens !== pkg.id)
                                                    e.currentTarget.style.borderColor = 'rgba(255,255,255,0.08)';
                                            }}
                                        >
                                            {/* Radio indicator */}
                                            <div style={{
                                                width: '18px', height: '18px', borderRadius: '50%',
                                                border: `2px solid ${selectedLens === pkg.id ? '#C9A96E' : 'rgba(255,255,255,0.15)'}`,
                                                display: 'flex', alignItems: 'center', justifyContent: 'center',
                                                flexShrink: 0, transition: 'border-color 0.2s ease',
                                            }}>
                                                {selectedLens === pkg.id && (
                                                    <div style={{
                                                        width: '8px', height: '8px', borderRadius: '50%',
                                                        background: '#C9A96E',
                                                    }} />
                                                )}
                                            </div>

                                            <div style={{ flex: 1, minWidth: 0 }}>
                                                <span style={{
                                                    color: '#F5F0E8', fontSize: '14px',
                                                    fontFamily: 'var(--font-sans, Inter, sans-serif)',
                                                    fontWeight: 500,
                                                }}>
                                                    {t(pkg.nameKey)}
                                                </span>
                                                <p style={{
                                                    color: 'rgba(245,240,232,0.4)', fontSize: '11px',
                                                    fontFamily: 'var(--font-sans, Inter, sans-serif)',
                                                    margin: '3px 0 0', lineHeight: '1.4',
                                                }}>
                                                    {t(pkg.descKey)}
                                                </p>
                                            </div>

                                            <span style={{
                                                color: '#C9A96E', fontSize: '13px',
                                                fontFamily: 'var(--font-mono, monospace)',
                                                fontWeight: 600, whiteSpace: 'nowrap', flexShrink: 0,
                                            }}>
                                                {pkg.price === 0 ? t('lens.free') : (language === 'ar' ? `+${pkg.price} ر.س` : `+SAR ${pkg.price}`)}
                                            </span>
                                        </button>
                                    ))}
                                </div>

                                <div style={{ display: 'flex', gap: '10px' }}>
                                    <button style={backBtnStyle} onClick={() => goToStep(0)}
                                        onMouseEnter={(e) => { e.currentTarget.style.borderColor = 'rgba(201,169,110,0.4)'; e.currentTarget.style.color = '#F5F0E8'; }}
                                        onMouseLeave={(e) => { e.currentTarget.style.borderColor = 'rgba(255,255,255,0.08)'; e.currentTarget.style.color = 'rgba(245,240,232,0.5)'; }}
                                    >
                                        {t('lens.back')}
                                    </button>
                                    <button
                                        style={{ ...goldBtnStyle, opacity: selectedLens ? 1 : 0.4, cursor: selectedLens ? 'pointer' : 'not-allowed' }}
                                        onClick={selectedLens ? handleLensNext : undefined}
                                        onMouseEnter={(e) => selectedLens && (e.currentTarget.style.background = '#b89558')}
                                        onMouseLeave={(e) => (e.currentTarget.style.background = '#C9A96E')}
                                    >
                                        {t('lens.next')}
                                    </button>
                                </div>
                            </div>
                        )}

                        {/* STEP 2: Prescription */}
                        {step === 2 && (
                            <div>
                                <h3 style={{
                                    fontFamily: 'var(--font-serif, Georgia, serif)',
                                    fontSize: '22px', color: '#F5F0E8',
                                    marginBottom: '20px', fontWeight: 400,
                                    textAlign: 'center',
                                }}>
                                    {t('lens.enter_prescription')}
                                </h3>

                                {/* Use Saved Prescription */}
                                {user && savedRxList.length > 0 && (
                                    <div style={{ marginBottom: '16px' }}>
                                        <button
                                            onClick={() => setShowSavedRx(!showSavedRx)}
                                            style={{
                                                width: '100%', padding: '10px',
                                                background: 'rgba(201,169,110,0.06)',
                                                border: '1px solid rgba(201,169,110,0.2)',
                                                borderRadius: '4px', cursor: 'pointer',
                                                color: '#C9A96E', fontSize: '12px',
                                                fontFamily: 'var(--font-mono, monospace)',
                                                letterSpacing: '0.1em', textTransform: 'uppercase',
                                            }}
                                        >
                                            {t('auth.use_saved_rx')}
                                        </button>
                                        {showSavedRx && (
                                            <div style={{
                                                marginTop: '8px',
                                                background: 'rgba(255,255,255,0.02)',
                                                border: '1px solid rgba(255,255,255,0.06)',
                                                borderRadius: '4px', padding: '8px',
                                                maxHeight: '140px', overflowY: 'auto',
                                            }}>
                                                {savedRxList.map(rx => (
                                                    <button
                                                        key={rx.id}
                                                        onClick={() => {
                                                            if (rx.leftSph != null) setLeftSph(rx.leftSph);
                                                            if (rx.rightSph != null) setRightSph(rx.rightSph);
                                                            if (rx.leftCyl != null) { setHasCylindrical(true); setLeftCyl(rx.leftCyl); }
                                                            if (rx.rightCyl != null) setRightCyl(rx.rightCyl);
                                                            if (rx.leftAxis) setLeftAxis(rx.leftAxis);
                                                            if (rx.rightAxis) setRightAxis(rx.rightAxis);
                                                            if (rx.name) setRxName(rx.name);
                                                            setShowSavedRx(false);
                                                        }}
                                                        style={{
                                                            width: '100%', textAlign: isRTL ? 'right' : 'left',
                                                            padding: '8px 10px', background: 'none',
                                                            border: 'none', cursor: 'pointer',
                                                            borderBottom: '1px solid rgba(255,255,255,0.04)',
                                                            color: '#F5F0E8', fontSize: '12px',
                                                            fontFamily: 'var(--font-sans, Inter, sans-serif)',
                                                        }}
                                                    >
                                                        <span style={{ fontWeight: 500 }}>{rx.name || t('auth.unnamed_rx')}</span>
                                                        <span style={{ color: 'rgba(245,240,232,0.3)', marginLeft: '8px', fontSize: '10px', fontFamily: 'var(--font-mono)' }}>
                                                            SPH: {rx.leftSph != null ? (typeof rx.leftSph === 'number' ? rx.leftSph.toFixed(2) : rx.leftSph) : '—'}
                                                        </span>
                                                    </button>
                                                ))}
                                            </div>
                                        )}
                                    </div>
                                )}

                                {/* Checkboxes */}
                                <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', marginBottom: '20px' }}>
                                    <label style={{
                                        display: 'flex', alignItems: 'center', gap: '10px',
                                        cursor: 'pointer', fontSize: '13px', color: '#F5F0E8',
                                        fontFamily: 'var(--font-sans, Inter, sans-serif)',
                                    }}>
                                        <input
                                            type="checkbox" checked={samePower}
                                            onChange={(e) => setSamePower(e.target.checked)}
                                            style={{ accentColor: '#C9A96E', width: '16px', height: '16px' }}
                                        />
                                        {t('lens.same_power')}
                                    </label>
                                    <label style={{
                                        display: 'flex', alignItems: 'center', gap: '10px',
                                        cursor: 'pointer', fontSize: '13px', color: '#F5F0E8',
                                        fontFamily: 'var(--font-sans, Inter, sans-serif)',
                                    }}>
                                        <input
                                            type="checkbox" checked={hasCylindrical}
                                            onChange={(e) => setHasCylindrical(e.target.checked)}
                                            style={{ accentColor: '#C9A96E', width: '16px', height: '16px' }}
                                        />
                                        {t('lens.has_cylindrical')}
                                    </label>
                                </div>

                                {/* Prescription Table */}
                                <div style={{
                                    background: 'rgba(255,255,255,0.02)',
                                    border: '1px solid rgba(255,255,255,0.06)',
                                    borderRadius: '6px', padding: '16px',
                                    marginBottom: '20px',
                                }}>
                                    {/* Header row */}
                                    <div style={{
                                        display: 'grid',
                                        gridTemplateColumns: '80px 1fr 1fr',
                                        gap: '10px',
                                        marginBottom: '12px',
                                        paddingBottom: '10px',
                                        borderBottom: '1px solid rgba(255,255,255,0.06)',
                                    }}>
                                        <span style={{
                                            fontSize: '10px', fontFamily: 'var(--font-mono, monospace)',
                                            letterSpacing: '0.1em', textTransform: 'uppercase',
                                            color: 'rgba(245,240,232,0.4)',
                                        }} />
                                        <span style={{
                                            fontSize: '10px', fontFamily: 'var(--font-mono, monospace)',
                                            letterSpacing: '0.1em', textTransform: 'uppercase',
                                            color: '#C9A96E', textAlign: 'center',
                                        }}>
                                            {t('lens.left_eye')}
                                        </span>
                                        <span style={{
                                            fontSize: '10px', fontFamily: 'var(--font-mono, monospace)',
                                            letterSpacing: '0.1em', textTransform: 'uppercase',
                                            color: '#C9A96E', textAlign: 'center',
                                        }}>
                                            {t('lens.right_eye')}
                                        </span>
                                    </div>

                                    {/* SPH row */}
                                    <div style={{
                                        display: 'grid', gridTemplateColumns: '80px 1fr 1fr',
                                        gap: '10px', marginBottom: '10px', alignItems: 'center',
                                    }}>
                                        <span style={{
                                            fontSize: '12px', fontFamily: 'var(--font-mono, monospace)',
                                            color: '#F5F0E8', fontWeight: 600,
                                        }}>SPH</span>
                                        <SelectDropdown
                                            value={leftSph}
                                            onChange={(v) => {
                                                setLeftSph(v);
                                                if (samePower) setRightSph(v);
                                            }}
                                            options={SPH_OPTIONS}
                                        />
                                        <SelectDropdown
                                            value={rightSph}
                                            onChange={(v) => setRightSph(v)}
                                            options={SPH_OPTIONS}
                                            style={samePower ? { opacity: 0.5, pointerEvents: 'none' } : {}}
                                        />
                                    </div>

                                    {/* CYL row */}
                                    {hasCylindrical && (
                                        <div style={{
                                            display: 'grid', gridTemplateColumns: '80px 1fr 1fr',
                                            gap: '10px', marginBottom: '10px', alignItems: 'center',
                                        }}>
                                            <span style={{
                                                fontSize: '12px', fontFamily: 'var(--font-mono, monospace)',
                                                color: '#F5F0E8', fontWeight: 600,
                                            }}>CYL</span>
                                            <SelectDropdown
                                                value={leftCyl}
                                                onChange={(v) => {
                                                    setLeftCyl(v);
                                                    if (samePower) setRightCyl(v);
                                                }}
                                                options={CYL_OPTIONS}
                                            />
                                            <SelectDropdown
                                                value={rightCyl}
                                                onChange={(v) => setRightCyl(v)}
                                                options={CYL_OPTIONS}
                                                style={samePower ? { opacity: 0.5, pointerEvents: 'none' } : {}}
                                            />
                                        </div>
                                    )}

                                    {/* Axis row */}
                                    {hasCylindrical && (
                                        <div style={{
                                            display: 'grid', gridTemplateColumns: '80px 1fr 1fr',
                                            gap: '10px', alignItems: 'center',
                                        }}>
                                            <span style={{
                                                fontSize: '12px', fontFamily: 'var(--font-mono, monospace)',
                                                color: '#F5F0E8', fontWeight: 600,
                                            }}>Axis</span>
                                            <input
                                                type="number" min={1} max={180} value={leftAxis}
                                                onChange={(e) => {
                                                    setLeftAxis(e.target.value);
                                                    if (samePower) setRightAxis(e.target.value);
                                                }}
                                                placeholder="1–180"
                                                style={{
                                                    background: 'rgba(255,255,255,0.05)',
                                                    border: '1px solid rgba(255,255,255,0.1)',
                                                    color: '#F5F0E8', padding: '8px 10px',
                                                    fontSize: '13px', fontFamily: 'var(--font-mono, monospace)',
                                                    borderRadius: '4px', outline: 'none', width: '100%',
                                                }}
                                            />
                                            <input
                                                type="number" min={1} max={180} value={rightAxis}
                                                onChange={(e) => setRightAxis(e.target.value)}
                                                placeholder="1–180"
                                                style={{
                                                    background: 'rgba(255,255,255,0.05)',
                                                    border: '1px solid rgba(255,255,255,0.1)',
                                                    color: '#F5F0E8', padding: '8px 10px',
                                                    fontSize: '13px', fontFamily: 'var(--font-mono, monospace)',
                                                    borderRadius: '4px', outline: 'none', width: '100%',
                                                    ...(samePower ? { opacity: 0.5, pointerEvents: 'none' } : {}),
                                                }}
                                            />
                                        </div>
                                    )}
                                </div>

                                {/* Name field */}
                                <div style={{ marginBottom: '20px' }}>
                                    <label style={{
                                        display: 'block', fontSize: '12px',
                                        fontFamily: 'var(--font-mono, monospace)',
                                        color: 'rgba(245,240,232,0.5)',
                                        letterSpacing: '0.1em', textTransform: 'uppercase',
                                        marginBottom: '8px',
                                    }}>
                                        {t('lens.whose_prescription')}
                                    </label>
                                    <input
                                        type="text" value={rxName}
                                        onChange={(e) => setRxName(e.target.value)}
                                        placeholder={t('lens.enter_name')}
                                        style={{
                                            width: '100%', background: 'rgba(255,255,255,0.05)',
                                            border: '1px solid rgba(255,255,255,0.1)',
                                            color: '#F5F0E8', padding: '12px 14px',
                                            fontSize: '14px', fontFamily: 'var(--font-sans, Inter, sans-serif)',
                                            borderRadius: '4px', outline: 'none',
                                            boxSizing: 'border-box',
                                        }}
                                    />
                                </div>

                                {/* Buttons */}
                                <div style={{ display: 'flex', gap: '10px' }}>
                                    <button style={backBtnStyle} onClick={() => goToStep(1)}
                                        onMouseEnter={(e) => { e.currentTarget.style.borderColor = 'rgba(201,169,110,0.4)'; e.currentTarget.style.color = '#F5F0E8'; }}
                                        onMouseLeave={(e) => { e.currentTarget.style.borderColor = 'rgba(255,255,255,0.08)'; e.currentTarget.style.color = 'rgba(245,240,232,0.5)'; }}
                                    >
                                        {t('lens.back')}
                                    </button>
                                    <button
                                        style={goldBtnStyle}
                                        onClick={finishAndAdd}
                                        onMouseEnter={(e) => (e.currentTarget.style.background = '#b89558')}
                                        onMouseLeave={(e) => (e.currentTarget.style.background = '#C9A96E')}
                                    >
                                        {t('lens.save_add_to_cart')}
                                    </button>
                                </div>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </>
    );
}
