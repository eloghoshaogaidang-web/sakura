import { type Language } from '@/components/RestaurantHeader';

// Shared footer for the public restaurant pages.
export default function RestaurantFooter({ language }: { language: Language }) {
    const ja = language === 'ja';
    return (
        <footer className="mt-auto border-t border-[#d8c8b6] bg-[#73392f] text-[#fffaf2]">
            <div className="mx-auto grid max-w-6xl gap-8 px-5 py-10 sm:grid-cols-3 sm:px-8">
                <div>
                    <p className="font-serif text-2xl font-semibold">桜 Sakura Table</p>
                    <p className="mt-2 text-sm leading-6 text-[#f6dfcc]">{ja ? '京都の家庭料理' : 'Japanese home cooking in Kyoto.'}</p>
                </div>
                {/* Links take visitors to the individual pages. */}
                <nav aria-label={ja ? 'フッターナビゲーション' : 'Footer navigation'} className="flex flex-col items-start gap-2 text-sm">
                    <a className="hover:underline" href="/">{ja ? 'ホーム' : 'Home'}</a>
                    <a className="hover:underline" href="/menu">{ja ? 'メニュー' : 'Menu'}</a>
                    <a className="hover:underline" href="/booking">{ja ? '席を予約する' : 'Book a table'}</a>
                    <a className="hover:underline" href="/staff/login">{ja ? 'スタッフログイン' : 'Staff sign in'}</a>
                </nav>
                <div>
                    <p className="font-semibold">{ja ? '営業時間' : 'Opening hours'}</p>
                    <p className="mt-2 text-sm leading-6 text-[#f6dfcc]">{ja ? 'ランチ' : 'Lunch'} 11:30–14:30<br />{ja ? 'ディナー' : 'Dinner'} 17:30–21:30</p>
                    <p className="mt-2 text-sm text-[#f6dfcc]">{ja ? '水曜日、12月31日から1月3日まで休業。日本時間。' : 'Closed Wednesdays and Dec 31–Jan 3. Japan time.'}</p>
                </div>
            </div>
            <div className="border-t border-white/20 px-5 py-4 text-center text-xs text-[#f6dfcc]">© {new Date().getFullYear()} Sakura Table</div>
        </footer>
    );
}
