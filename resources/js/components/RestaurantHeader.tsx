import { router, usePage } from '@inertiajs/react';
import { useNickname } from '@/hooks/use-nickname';
import { useCart } from '@/hooks/use-cart';
export type Language = 'en' | 'ja';

type Props = {
    language: Language;
    onLanguageChange: (language: Language) => void;
};

// Shared navigation for the public home and menu pages.
export default function RestaurantHeader({ language, onLanguageChange }: Props) {
    const cart = useCart();
    const { nickname } = useNickname();
    const { auth } = usePage<{ auth: { user: { name: string } | null } }>().props;
    const labels = language === 'en'
        ? { home: 'Home', menu: 'Menu', book: 'Book a table', login: 'Log in', register: 'Sign up' }
        : { home: 'ホーム', menu: 'メニュー', book: '予約する', login: 'ログイン', register: '新規登録' };

    return (
        <header className="border-b border-[#e5d8c8] bg-[#f8f1e5]">
            <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-5 py-4 sm:px-8">
                {/* The restaurant name returns visitors to the public home page. */}
                <a href="/" className="text-xl font-bold tracking-tight text-[#73392f]">桜 <span>Sakura Table</span></a>
                <nav aria-label="Restaurant navigation" className="flex flex-wrap items-center gap-3 text-sm font-medium sm:gap-5">
                    <a href="/">{labels.home}</a>
                    <a href="/menu">{labels.menu}</a>
                    <a href="/booking" className="font-semibold text-[#73392f]">{labels.book}</a>
                    <a href="/cart" className="font-semibold text-[#73392f]">{language === 'ja' ? 'カート' : 'Cart'} ({cart.count})</a>
                    {/* The profile link displays the browser's chosen nickname. */}
                    <a href="/profile/nickname" className="font-semibold text-[#73392f]">
                        {nickname || (language === 'ja' ? 'プロフィール' : 'Nickname profile')}
                    </a>
                    {/* Show the visitor's current session on the public pages. */}
                    {auth.user ? (
                        <>
                            <span className="text-[#67574a]">{language === 'ja' ? 'ログイン中' : 'Signed in'}</span>
                            <button type="button" onClick={() => router.post('/logout')} className="font-semibold text-[#73392f] underline">
                                {language === 'ja' ? 'ログアウト' : 'Log out'}
                            </button>
                        </>
                    ) : (
                        <>
                            <a href="/login">{labels.login}</a>
                            <a href="/register" className="rounded-full bg-[#73392f] px-4 py-2 text-white">{labels.register}</a>
                        </>
                    )}
                    {/* These buttons change the current page's language. */}
                    <div className="flex rounded-full border border-[#d8c8b6] p-1" aria-label="Language">
                        {(['en', 'ja'] as const).map((lang) => (
                            <button key={lang} type="button" aria-pressed={language === lang} onClick={() => onLanguageChange(lang)}
                                className={`rounded-full px-3 py-1 ${language === lang ? 'bg-[#73392f] text-white' : ''}`}>
                                {lang === 'en' ? 'EN' : '日本語'}
                            </button>
                        ))}
                    </div>
                </nav>
            </div>
        </header>
    );
}
