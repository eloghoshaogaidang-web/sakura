import { router, usePage } from '@inertiajs/react';
import { Menu, X } from 'lucide-react';
import { useId, useRef, useState } from 'react';
import { useNickname } from '@/hooks/use-nickname';
import { useCart } from '@/hooks/use-cart';

export type Language = 'en' | 'ja';

type Props = {
    language: Language;
    onLanguageChange: (language: Language) => void;
};

const linkStyle = 'block rounded-lg px-3 py-3 xl:px-0 xl:py-1';

// Shared navigation for the public restaurant pages.
export default function RestaurantHeader({ language, onLanguageChange }: Props) {
    const cart = useCart();
    const { nickname } = useNickname();
    const { auth } = usePage<{ auth: { user: { name: string } | null } }>().props;
    const [open, setOpen] = useState(false);
    const menuId = useId();
    const toggle = useRef<HTMLButtonElement>(null);
    const labels = language === 'en'
        ? { home: 'Home', menu: 'Menu', book: 'Book a table', login: 'Log in', register: 'Sign up' }
        : { home: 'ホーム', menu: 'メニュー', book: '予約する', login: 'ログイン', register: '新規登録' };

    return (
        <header className="border-b border-[#e5d8c8] bg-[#f8f1e5]"
            onKeyDown={(event) => {
                if (event.key === 'Escape' && open) {
                    setOpen(false);
                    toggle.current?.focus();
                }
            }}>
            <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-x-4 px-4 py-3 sm:px-8 xl:gap-5">
                <a href="/" className="shrink-0 text-xl font-bold tracking-tight text-[#73392f]">桜 <span>Sakura Table</span></a>

                {/* The hamburger opens the same links shown across the desktop header. */}
                <button ref={toggle} type="button" aria-expanded={open} aria-controls={menuId}
                    aria-label={open ? (language === 'ja' ? 'メニューを閉じる' : 'Close navigation') : (language === 'ja' ? 'メニューを開く' : 'Open navigation')}
                    onClick={() => setOpen(!open)}
                    className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-xl border border-[#d8c8b6] text-[#73392f] xl:hidden">
                    {open ? <X size={22} aria-hidden="true" /> : <Menu size={22} aria-hidden="true" />}
                </button>

                <nav id={menuId} aria-label={language === 'ja' ? 'ナビゲーション' : 'Restaurant navigation'}
                    onClick={(event) => {
                        if ((event.target as HTMLElement).closest('a')) setOpen(false);
                    }}
                    className={(open ? 'flex' : 'hidden') + ' w-full min-w-0 flex-col items-stretch gap-1 border-t border-[#e5d8c8] py-3 text-sm font-medium xl:flex xl:w-auto xl:flex-row xl:items-center xl:gap-5 xl:border-0 xl:py-0'}>
                    <a className={linkStyle} href="/">{labels.home}</a>
                    <a className={linkStyle} href="/menu">{labels.menu}</a>
                    <a className={linkStyle + ' font-semibold text-[#73392f]'} href="/booking">{labels.book}</a>
                    <a className={linkStyle + ' font-semibold text-[#73392f]'} href="/cart">{language === 'ja' ? 'カート' : 'Cart'} ({cart.count})</a>
                    {/* Long nicknames can wrap on small screens. */}
                    <a className={linkStyle + ' min-w-0 break-words font-semibold text-[#73392f] xl:max-w-40'} href="/profile/nickname">
                        {nickname || (language === 'ja' ? 'プロフィール' : 'Nickname profile')}
                    </a>
                    {auth.user ? (
                        <>
                            <span className="px-3 py-2 text-[#67574a] xl:px-0">{language === 'ja' ? 'ログイン中' : 'Signed in'}</span>
                            <button type="button" onClick={() => { setOpen(false); router.post('/logout'); }}
                                className={linkStyle + ' text-left font-semibold text-[#73392f] underline'}>
                                {language === 'ja' ? 'ログアウト' : 'Log out'}
                            </button>
                        </>
                    ) : (
                        <>
                            <a className={linkStyle} href="/login">{labels.login}</a>
                            <a href="/register" className="rounded-xl bg-[#73392f] px-4 py-3 text-center font-semibold text-white xl:rounded-full xl:py-2">{labels.register}</a>
                        </>
                    )}
                    {/* Language controls stay inside the mobile dropdown. */}
                    <div className="mt-2 flex w-fit rounded-full border border-[#d8c8b6] p-1 xl:mt-0" role="group" aria-label="Language">
                        {(['en', 'ja'] as const).map((lang) => (
                            <button key={lang} type="button" aria-pressed={language === lang} onClick={() => onLanguageChange(lang)}
                                className={'min-h-9 rounded-full px-3 py-1 ' + (language === lang ? 'bg-[#73392f] text-white' : '')}>
                                {lang === 'en' ? 'EN' : '日本語'}
                            </button>
                        ))}
                    </div>
                </nav>
            </div>
        </header>
    );
}