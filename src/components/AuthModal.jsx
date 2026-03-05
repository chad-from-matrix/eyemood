import { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';

export default function AuthModal() {
    const {
        authModalOpen, closeAuthModal, authModalTab, setAuthModalTab,
        authModalMessage, login, signup, loginWithGoogle, resetPassword,
    } = useAuth();
    const { t, language } = useLanguage();
    const isRTL = language === 'ar';

    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [fullName, setFullName] = useState('');
    const [showPassword, setShowPassword] = useState(false);
    const [showConfirm, setShowConfirm] = useState(false);
    const [error, setError] = useState('');
    const [fieldErrors, setFieldErrors] = useState({});
    const [submitting, setSubmitting] = useState(false);
    const [resetSent, setResetSent] = useState(false);

    const resetForm = () => {
        setEmail(''); setPassword(''); setConfirmPassword(''); setFullName('');
        setError(''); setFieldErrors({}); setResetSent(false);
    };

    const switchTab = (tab) => {
        resetForm();
        setAuthModalTab(tab);
    };

    const handleClose = () => {
        resetForm();
        closeAuthModal();
    };

    const handleLogin = async (e) => {
        e.preventDefault();
        setError(''); setFieldErrors({});
        if (!email) { setFieldErrors(f => ({ ...f, email: t('auth.required') })); return; }
        if (!password) { setFieldErrors(f => ({ ...f, password: t('auth.required') })); return; }
        setSubmitting(true);
        try {
            await login(email, password);
            handleClose();
        } catch (err) {
            setError(err.code === 'auth/invalid-credential'
                ? t('auth.invalid_credentials')
                : err.code === 'auth/user-not-found'
                    ? t('auth.user_not_found')
                    : err.message);
        }
        setSubmitting(false);
    };

    const handleSignup = async (e) => {
        e.preventDefault();
        setError(''); setFieldErrors({});
        if (!fullName) { setFieldErrors(f => ({ ...f, fullName: t('auth.required') })); return; }
        if (!email) { setFieldErrors(f => ({ ...f, email: t('auth.required') })); return; }
        if (!password) { setFieldErrors(f => ({ ...f, password: t('auth.required') })); return; }
        if (password.length < 6) { setFieldErrors(f => ({ ...f, password: t('auth.password_min') })); return; }
        if (password !== confirmPassword) { setFieldErrors(f => ({ ...f, confirmPassword: t('auth.password_mismatch') })); return; }
        setSubmitting(true);
        try {
            await signup(email, password, fullName);
            handleClose();
        } catch (err) {
            setError(err.code === 'auth/email-already-in-use'
                ? t('auth.email_in_use')
                : err.message);
        }
        setSubmitting(false);
    };

    const handleGoogle = async () => {
        setError('');
        setSubmitting(true);
        try {
            await loginWithGoogle();
            handleClose();
        } catch (err) {
            if (err.code !== 'auth/popup-closed-by-user') {
                setError(err.message);
            }
        }
        setSubmitting(false);
    };

    const handleForgotPassword = async () => {
        setError('');
        if (!email) { setFieldErrors(f => ({ ...f, email: t('auth.enter_email_reset') })); return; }
        try {
            await resetPassword(email);
            setResetSent(true);
        } catch (err) {
            setError(err.message);
        }
    };

    if (!authModalOpen) return null;

    const isLogin = authModalTab === 'login';

    const inputStyle = {
        width: '100%', boxSizing: 'border-box',
        background: 'rgba(255,255,255,0.04)',
        border: '1px solid rgba(255,255,255,0.1)',
        color: '#F5F0E8', padding: '13px 14px',
        fontSize: '14px', fontFamily: 'var(--font-sans, Inter, sans-serif)',
        borderRadius: '4px', outline: 'none',
        transition: 'border-color 0.2s ease',
    };

    const labelStyle = {
        display: 'block', fontSize: '11px',
        fontFamily: 'var(--font-mono, monospace)',
        letterSpacing: '0.1em', textTransform: 'uppercase',
        color: 'rgba(245,240,232,0.5)', marginBottom: '6px',
    };

    const btnGold = {
        width: '100%', padding: '14px',
        background: '#C9A96E', color: '#0A0A0A',
        border: 'none', fontSize: '12px',
        fontFamily: 'var(--font-mono, monospace)',
        letterSpacing: '0.15em', textTransform: 'uppercase',
        fontWeight: 600, cursor: submitting ? 'wait' : 'pointer',
        borderRadius: '4px', transition: 'background 0.2s ease',
        opacity: submitting ? 0.7 : 1,
    };

    return (
        <>
            {/* Backdrop */}
            <div
                onClick={handleClose}
                style={{
                    position: 'fixed', inset: 0, zIndex: 9994,
                    background: 'rgba(0,0,0,0.7)', backdropFilter: 'blur(4px)',
                    animation: 'fadeIn 0.25s ease',
                }}
            />

            {/* Modal */}
            <div
                dir={isRTL ? 'rtl' : 'ltr'}
                style={{
                    position: 'fixed', zIndex: 9995, inset: 0,
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                }}
            >
                <div
                    style={{
                        background: '#111111',
                        width: '100%', height: '100%',
                        maxWidth: '460px', maxHeight: '90vh',
                        overflowY: 'auto', display: 'flex', flexDirection: 'column',
                        position: 'relative',
                        borderRadius: window.innerWidth >= 768 ? '8px' : '0',
                        border: window.innerWidth >= 768 ? '1px solid rgba(255,255,255,0.06)' : 'none',
                        animation: 'fadeIn 0.3s ease',
                    }}
                >
                    {/* Header */}
                    <div style={{
                        padding: '24px 28px 0', display: 'flex',
                        justifyContent: 'space-between', alignItems: 'center',
                    }}>
                        <span style={{
                            fontFamily: 'var(--font-serif, Georgia, serif)',
                            fontSize: '20px', letterSpacing: '0.15em',
                            color: '#F5F0E8', fontWeight: 300,
                        }}>EYEMOOD</span>
                        <button onClick={handleClose} style={{
                            background: 'none', border: 'none', cursor: 'pointer',
                            color: 'rgba(245,240,232,0.4)', padding: '4px',
                        }} aria-label="Close">
                            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                <line x1="18" y1="6" x2="6" y2="18" /><line x1="6" y1="6" x2="18" y2="18" />
                            </svg>
                        </button>
                    </div>

                    {/* Tabs */}
                    <div style={{
                        display: 'flex', padding: '20px 28px 0', gap: '0',
                        borderBottom: '1px solid rgba(255,255,255,0.06)',
                    }}>
                        {['login', 'signup'].map(tab => (
                            <button
                                key={tab}
                                onClick={() => switchTab(tab)}
                                style={{
                                    flex: 1, padding: '12px 0',
                                    background: 'none', border: 'none',
                                    borderBottom: `2px solid ${authModalTab === tab ? '#C9A96E' : 'transparent'}`,
                                    color: authModalTab === tab ? '#F5F0E8' : 'rgba(245,240,232,0.4)',
                                    fontSize: '12px', fontFamily: 'var(--font-mono, monospace)',
                                    letterSpacing: '0.15em', textTransform: 'uppercase',
                                    cursor: 'pointer', fontWeight: 600,
                                    transition: 'all 0.2s ease',
                                }}
                            >
                                {tab === 'login' ? t('auth.login') : t('auth.signup')}
                            </button>
                        ))}
                    </div>

                    {/* Content */}
                    <div style={{ padding: '24px 28px 28px', flex: 1 }}>
                        {/* Prompt message */}
                        {authModalMessage && (
                            <div style={{
                                background: 'rgba(201,169,110,0.08)',
                                border: '1px solid rgba(201,169,110,0.2)',
                                borderRadius: '4px', padding: '10px 14px',
                                marginBottom: '16px', fontSize: '13px',
                                color: '#C9A96E', fontFamily: 'var(--font-sans, Inter, sans-serif)',
                            }}>
                                {authModalMessage}
                            </div>
                        )}

                        {/* Global error */}
                        {error && (
                            <div style={{
                                background: 'rgba(239,68,68,0.08)',
                                border: '1px solid rgba(239,68,68,0.2)',
                                borderRadius: '4px', padding: '10px 14px',
                                marginBottom: '16px', fontSize: '13px',
                                color: '#ef4444', fontFamily: 'var(--font-sans, Inter, sans-serif)',
                            }}>
                                {error}
                            </div>
                        )}

                        {/* Reset password sent */}
                        {resetSent && (
                            <div style={{
                                background: 'rgba(34,197,94,0.08)',
                                border: '1px solid rgba(34,197,94,0.2)',
                                borderRadius: '4px', padding: '10px 14px',
                                marginBottom: '16px', fontSize: '13px',
                                color: '#22c55e', fontFamily: 'var(--font-sans, Inter, sans-serif)',
                            }}>
                                {t('auth.reset_email_sent')}
                            </div>
                        )}

                        <form onSubmit={isLogin ? handleLogin : handleSignup}>
                            {/* Full Name (signup only) */}
                            {!isLogin && (
                                <div style={{ marginBottom: '14px' }}>
                                    <label style={labelStyle}>{t('auth.full_name')}</label>
                                    <input
                                        type="text" value={fullName}
                                        onChange={(e) => setFullName(e.target.value)}
                                        placeholder={t('auth.full_name')}
                                        style={{ ...inputStyle, borderColor: fieldErrors.fullName ? '#ef4444' : 'rgba(255,255,255,0.1)' }}
                                    />
                                    {fieldErrors.fullName && <p style={{ color: '#ef4444', fontSize: '11px', marginTop: '4px' }}>{fieldErrors.fullName}</p>}
                                </div>
                            )}

                            {/* Email */}
                            <div style={{ marginBottom: '14px' }}>
                                <label style={labelStyle}>{t('auth.email')}</label>
                                <input
                                    type="email" value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                    placeholder={t('auth.email')}
                                    style={{ ...inputStyle, borderColor: fieldErrors.email ? '#ef4444' : 'rgba(255,255,255,0.1)' }}
                                />
                                {fieldErrors.email && <p style={{ color: '#ef4444', fontSize: '11px', marginTop: '4px' }}>{fieldErrors.email}</p>}
                            </div>

                            {/* Password */}
                            <div style={{ marginBottom: isLogin ? '8px' : '14px' }}>
                                <label style={labelStyle}>{t('auth.password')}</label>
                                <div style={{ position: 'relative' }}>
                                    <input
                                        type={showPassword ? 'text' : 'password'} value={password}
                                        onChange={(e) => setPassword(e.target.value)}
                                        placeholder="••••••••"
                                        style={{ ...inputStyle, paddingRight: '42px', borderColor: fieldErrors.password ? '#ef4444' : 'rgba(255,255,255,0.1)' }}
                                    />
                                    <button type="button" onClick={() => setShowPassword(!showPassword)}
                                        style={{
                                            position: 'absolute', top: '50%', transform: 'translateY(-50%)',
                                            [isRTL ? 'left' : 'right']: '12px',
                                            background: 'none', border: 'none', cursor: 'pointer',
                                            color: 'rgba(245,240,232,0.4)', padding: '2px',
                                        }}>
                                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                                            {showPassword ? (
                                                <><path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94" /><path d="M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19" /><line x1="1" y1="1" x2="23" y2="23" /></>
                                            ) : (
                                                <><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" /><circle cx="12" cy="12" r="3" /></>
                                            )}
                                        </svg>
                                    </button>
                                </div>
                                {fieldErrors.password && <p style={{ color: '#ef4444', fontSize: '11px', marginTop: '4px' }}>{fieldErrors.password}</p>}
                            </div>

                            {/* Forgot Password (login only) */}
                            {isLogin && (
                                <div style={{ textAlign: isRTL ? 'left' : 'right', marginBottom: '16px' }}>
                                    <button type="button" onClick={handleForgotPassword} style={{
                                        background: 'none', border: 'none', cursor: 'pointer',
                                        color: '#C9A96E', fontSize: '11px',
                                        fontFamily: 'var(--font-mono, monospace)',
                                    }}>
                                        {t('auth.forgot_password')}
                                    </button>
                                </div>
                            )}

                            {/* Confirm Password (signup only) */}
                            {!isLogin && (
                                <div style={{ marginBottom: '18px' }}>
                                    <label style={labelStyle}>{t('auth.confirm_password')}</label>
                                    <div style={{ position: 'relative' }}>
                                        <input
                                            type={showConfirm ? 'text' : 'password'} value={confirmPassword}
                                            onChange={(e) => setConfirmPassword(e.target.value)}
                                            placeholder="••••••••"
                                            style={{ ...inputStyle, paddingRight: '42px', borderColor: fieldErrors.confirmPassword ? '#ef4444' : 'rgba(255,255,255,0.1)' }}
                                        />
                                        <button type="button" onClick={() => setShowConfirm(!showConfirm)}
                                            style={{
                                                position: 'absolute', top: '50%', transform: 'translateY(-50%)',
                                                [isRTL ? 'left' : 'right']: '12px',
                                                background: 'none', border: 'none', cursor: 'pointer',
                                                color: 'rgba(245,240,232,0.4)', padding: '2px',
                                            }}>
                                            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                                                {showConfirm ? (
                                                    <><path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94" /><path d="M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19" /><line x1="1" y1="1" x2="23" y2="23" /></>
                                                ) : (
                                                    <><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" /><circle cx="12" cy="12" r="3" /></>
                                                )}
                                            </svg>
                                        </button>
                                    </div>
                                    {fieldErrors.confirmPassword && <p style={{ color: '#ef4444', fontSize: '11px', marginTop: '4px' }}>{fieldErrors.confirmPassword}</p>}
                                </div>
                            )}

                            {/* Submit button */}
                            <button type="submit" style={btnGold} disabled={submitting}
                                onMouseEnter={(e) => !submitting && (e.currentTarget.style.background = '#b89558')}
                                onMouseLeave={(e) => (e.currentTarget.style.background = '#C9A96E')}>
                                {submitting ? '...' : (isLogin ? t('auth.login') : t('auth.signup'))}
                            </button>
                        </form>

                        {/* Divider */}
                        <div style={{
                            display: 'flex', alignItems: 'center', gap: '12px',
                            margin: '20px 0',
                        }}>
                            <div style={{ flex: 1, height: '1px', background: 'rgba(255,255,255,0.08)' }} />
                            <span style={{
                                fontSize: '11px', color: 'rgba(245,240,232,0.3)',
                                fontFamily: 'var(--font-mono, monospace)',
                            }}>{t('auth.or')}</span>
                            <div style={{ flex: 1, height: '1px', background: 'rgba(255,255,255,0.08)' }} />
                        </div>

                        {/* Google Sign-In */}
                        <button onClick={handleGoogle} disabled={submitting} style={{
                            width: '100%', padding: '12px',
                            background: 'rgba(255,255,255,0.04)',
                            border: '1px solid rgba(255,255,255,0.12)',
                            borderRadius: '4px', cursor: submitting ? 'wait' : 'pointer',
                            display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '10px',
                            fontSize: '13px', color: '#F5F0E8',
                            fontFamily: 'var(--font-sans, Inter, sans-serif)',
                            transition: 'border-color 0.2s ease',
                        }}
                            onMouseEnter={(e) => (e.currentTarget.style.borderColor = 'rgba(255,255,255,0.25)')}
                            onMouseLeave={(e) => (e.currentTarget.style.borderColor = 'rgba(255,255,255,0.12)')}>
                            <svg width="18" height="18" viewBox="0 0 24 24">
                                <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 0 1-2.2 3.32v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.1z" fill="#4285F4" />
                                <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853" />
                                <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05" />
                                <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335" />
                            </svg>
                            {t('auth.continue_google')}
                        </button>

                        {/* Switch tab link */}
                        <p style={{
                            textAlign: 'center', marginTop: '20px',
                            fontSize: '13px', color: 'rgba(245,240,232,0.4)',
                            fontFamily: 'var(--font-sans, Inter, sans-serif)',
                        }}>
                            {isLogin ? t('auth.no_account') : t('auth.have_account')}{' '}
                            <button onClick={() => switchTab(isLogin ? 'signup' : 'login')} style={{
                                background: 'none', border: 'none', cursor: 'pointer',
                                color: '#C9A96E', fontSize: '13px',
                                fontFamily: 'var(--font-sans, Inter, sans-serif)',
                                textDecoration: 'underline', textUnderlineOffset: '3px',
                            }}>
                                {isLogin ? t('auth.signup') : t('auth.login')}
                            </button>
                        </p>
                    </div>
                </div>
            </div>

            <style>{`
                @keyframes fadeIn {
                    from { opacity: 0; transform: scale(0.97); }
                    to { opacity: 1; transform: scale(1); }
                }
            `}</style>
        </>
    );
}
