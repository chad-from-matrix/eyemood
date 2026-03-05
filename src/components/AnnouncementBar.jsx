import { useState, useEffect } from 'react';
import { collection, getDocs, query, where } from 'firebase/firestore';
import { db } from '../firebase';
import { useLanguage } from '../context/LanguageContext';

export default function AnnouncementBar() {
    const { language } = useLanguage();
    const [offer, setOffer] = useState(null);
    const [dismissed, setDismissed] = useState(false);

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

    if (!offer || dismissed) return null;

    const text = language === 'ar' ? (offer.textAr || offer.textEn) : offer.textEn;

    return (
        <div style={{
            background: offer.bgColor || '#C9A96E',
            color: offer.textColor || '#0A0A0A',
            textAlign: 'center',
            padding: '8px 40px',
            fontSize: '12px',
            fontFamily: 'var(--font-mono, monospace)',
            letterSpacing: '0.05em',
            position: 'relative',
            zIndex: 60,
        }}>
            {text}
            <button
                onClick={() => setDismissed(true)}
                style={{
                    position: 'absolute',
                    right: '12px', top: '50%', transform: 'translateY(-50%)',
                    background: 'none', border: 'none',
                    color: offer.textColor || '#0A0A0A',
                    cursor: 'pointer', fontSize: '16px', opacity: 0.6,
                }}
            >×</button>
        </div>
    );
}
