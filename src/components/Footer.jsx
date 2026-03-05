import { Link } from 'react-router-dom';
import { useLanguage } from '../context/LanguageContext';

export default function Footer() {
    const { t } = useLanguage();

    const footerLinks = {
        Shop: [
            { label: t('nav.eyeglasses'), path: '/eyeglasses' },
            { label: t('nav.sunglasses'), path: '/sunglasses' },
            { label: t('nav.accessories'), path: '/accessories' },
            { label: t('nav.about'), path: '/about' },
        ],
        Help: [
            { label: t('product_detail.size_guide'), path: '/about' },
            { label: t('product_detail.shipping_returns'), path: '/about' },
            { label: t('footer.contact'), path: '/about' },
            { label: t('footer.faq'), path: '/about' },
        ],
    };

    return (
        <footer className="footer-always-dark border-t pt-16 pb-8 mt-auto" style={{ borderColor: 'rgba(255,255,255,0.06)' }}>
            <div className="max-w-[1440px] mx-auto px-6 md:px-10">
                <div className="grid grid-cols-1 md:grid-cols-4 gap-12 mb-16">
                    {/* Brand Column */}
                    <div className="md:col-span-1">
                        <Link to="/" className="font-serif text-2xl tracking-[0.2em] text-off-white font-light block mb-4">
                            EYEMOOD
                        </Link>
                        <p className="text-muted font-sans text-sm leading-relaxed mb-6">
                            {t('hero.subtext')}
                        </p>
                        <div className="flex gap-4">
                            {['Instagram', 'Pinterest', 'Twitter'].map((social) => (
                                <a
                                    key={social}
                                    href="#"
                                    className="text-muted hover:text-accent transition-colors duration-300 text-xs font-mono uppercase tracking-widest"
                                >
                                    {social.slice(0, 2)}
                                </a>
                            ))}
                        </div>
                    </div>

                    {/* Nav Columns */}
                    {Object.entries(footerLinks).map(([heading, links]) => (
                        <div key={heading}>
                            <h4 className="font-mono text-xs tracking-[0.2em] text-muted uppercase mb-6">{heading}</h4>
                            <ul className="space-y-3">
                                {links.map((link) => (
                                    <li key={link.label}>
                                        <Link
                                            to={link.path}
                                            className="font-sans text-sm text-muted hover:text-off-white transition-colors duration-300"
                                        >
                                            {link.label}
                                        </Link>
                                    </li>
                                ))}
                            </ul>
                        </div>
                    ))}

                    {/* Newsletter */}
                    <div>
                        <h4 className="font-mono text-xs tracking-[0.2em] text-muted uppercase mb-6">{t('footer.subscribe_heading')}</h4>
                        <p className="text-muted text-sm mb-4">{t('home.email_title')}</p>
                        <form className="flex flex-col gap-2" onSubmit={(e) => e.preventDefault()}>
                            <input
                                type="email"
                                placeholder="your@email.com"
                                className="bg-surface-2 border border-white/[0.08] text-off-white font-sans text-sm px-4 py-3 outline-none focus:border-accent/50 transition-colors duration-300 placeholder-muted/50"
                            />
                            <button
                                type="submit"
                                className="bg-accent text-black font-sans text-sm tracking-wider uppercase py-3 hover:bg-accent-dark transition-colors duration-300"
                            >
                                {t('footer.subscribe_button')}
                            </button>
                        </form>
                    </div>
                </div>

                {/* Bottom Bar */}
                <div className="border-t border-white/[0.06] pt-8 flex flex-col md:flex-row items-center justify-between gap-4">
                    <p className="font-mono text-xs text-muted">© 2026 EYEMOOD. {t('footer.rights')}</p>
                    <div className="flex gap-6">
                        {[{ key: 'footer.privacy', default: 'Privacy Policy' }, { key: 'footer.terms', default: 'Terms of Service' }, { key: 'footer.cookie', default: 'Cookie Policy' }].map((item) => (
                            <a key={item.key} href="#" className="font-mono text-xs text-muted hover:text-off-white transition-colors duration-300">
                                {t(item.key, item.default)}
                            </a>
                        ))}
                    </div>
                </div>
            </div>
        </footer>
    );
}
