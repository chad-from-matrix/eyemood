import { useState, useEffect } from 'react';
import { collection, getDocs, query, where } from 'firebase/firestore';
import { db } from '../firebase';
import { useLanguage } from '../context/LanguageContext';
import { useTheme } from '../context/ThemeContext';

export default function AnnouncementBar() {
    const { language, t } = useLanguage();
    const { theme } = useTheme();
    const [offer, setOffer] = useState(null);
    const [dismissed, setDismissed] = useState(false);
    const [currentMsg, setCurrentMsg] = useState(0);

    const msgs = [t('home.announcement1'), t('home.announcement2'), t('home.announcement3')];

    useEffect(() => {
        if (theme === 'light') {
            const timer = setInterval(() => setCurrentMsg(p => (p + 1) % msgs.length), 3000);
            return () => clearInterval(timer);
        }
    }, [theme, msgs.length]);

    useEffect(() => {
        (async () => {
            try {
                const snap = await getDocs(collection(db, 'offers'));
                const now = new Date().toISOString().slice(0, 10);
                const active = snap.docs
                    .map(d => ({ id: d.id, ...d.data() }))
                    .find(o => o.active && (!o.endDate || o.endDate >= now) && (!o.startDate || o.startDate <= now));
                if (active) setOffer(active);
            } catch { }
        })();
    }, []);

    if (dismissed) return null;

    // Use rotating messages for light mode, otherwise use Firebase offer
    const isLightHome = theme === 'light' && window.location.pathname === '/';
    const text = isLightHome ? msgs[currentMsg] : (offer ? (language === 'ar' ? (offer.textAr || offer.textEn) : offer.textEn) : null);

    if (!text && !isLightHome) return null;

    return (
        <div style={{
            background: isLightHome ? 'var(--theme-accent)' : (offer?.bgColor || '#C9A96E'),
            color: isLightHome ? '#FFFFFF' : (offer?.textColor || '#0A0A0A'),
            textAlign: 'center',
            padding: '8px 40px',
            fontSize: '12px',
            fontFamily: 'var(--font-mono, monospace)',
            letterSpacing: '0.05em',
            position: 'fixed',
            top: 0,
            left: 0,
            right: 0,
            height: '36px',
            zIndex: 100,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            transition: 'all 0.4s ease',
        }}>
            {text}
            <button
                onClick={() => setDismissed(true)}
                style={{
                    position: 'absolute',
                    right: '12px', top: '50%', transform: 'translateY(-50%)',
                    background: 'none', border: 'none',
                    color: offer?.textColor || '#0A0A0A',
                    cursor: 'pointer', fontSize: '16px', opacity: 0.6,
                }}
            >×</button>
        </div>
    );
}
