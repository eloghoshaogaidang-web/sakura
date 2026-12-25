import RestaurantFooter from '@/components/RestaurantFooter';
import RestaurantHeader, { type Language } from '@/components/RestaurantHeader';
import DishCard, { type RestaurantMenu } from '@/components/DishCard';
import { Head } from '@inertiajs/react';
import { useState } from 'react';

// Edit interface labels in both languages here.
const words = {
    en: {
        menu: 'Menu', eyebrow: 'Kyoto · Japanese home cooking', title: 'A seat at Sakura Table.',
        intro: 'Comforting Japanese dishes, served with care in our small Kyoto restaurant.',
        explore: 'Explore the menu', menuTitle: 'Our menu', menuIntro: 'Prices are in Japanese yen and include tax.',
        all: 'All dishes', allergens: 'Allergens', none: 'None listed', ask: 'Changes daily. Please ask staff.',
        lunch: 'Lunch only', illustration: 'Illustration', hours: 'Opening hours',
        closed: 'Closed Wednesdays and December 31 to January 3.',
        time: 'All times are Japan time (Asia/Tokyo).', lunchHours: 'Lunch', dinnerHours: 'Dinner',
    },
    ja: {
        menu: 'メニュー', eyebrow: '京都 · 家庭料理', title: 'さくらテーブルへようこそ。',
        intro: '京都の小さな食堂で、心を込めた日本の家庭料理をお届けします。',
        explore: 'メニューを見る', menuTitle: 'お品書き', menuIntro: '価格は税込の日本円表示です。',
        all: 'すべて', allergens: 'アレルゲン', none: '記載なし', ask: '日替わりです。スタッフにお尋ねください。',
        lunch: 'ランチ限定', illustration: 'イラスト', hours: '営業時間',
        closed: '水曜日、12月31日から1月3日まで休業。',
        time: '時刻はすべて日本時間（Asia/Tokyo）です。', lunchHours: 'ランチ', dinnerHours: 'ディナー',
    },
};

// Laravel supplies menu data through Inertia. These controls update the page locally.
export default function MenuPage({ menu }: { menu: RestaurantMenu }) {
    const [language, setLanguage] = useState<Language>('en');
    const [category, setCategory] = useState('all');
    const t = words[language];
    const dishes = menu.dishes.filter((dish) => category === 'all' || dish.category === category);

    return (
        <div lang={language} className="flex min-h-screen flex-col bg-[#f8f1e5] text-[#382a22]">
            <Head title="Sakura Table" />
            {/* Shared navigation keeps the home and menu links consistent. */}
            <RestaurantHeader language={language} onLanguageChange={setLanguage} />

            <main className="mx-auto w-full max-w-6xl flex-1 px-5 sm:px-8">
                {/* The menu is a dedicated page with categories and prices. */}
                <div className="py-10 sm:py-16">
                    <p className="text-xs font-bold tracking-[0.18em] text-[#8c3d31] uppercase">Sakura Table</p>
                    <h1 className="mt-3 font-serif text-4xl font-semibold sm:text-5xl">{t.menuTitle}</h1>
                    <p className="mt-3 text-[#67574a]">{t.menuIntro}</p>
                </div>
                {/* Category buttons filter the menu without reloading the page. */}
                <section id="menu" className="border-t border-[#e5d8c8] py-12">
                    <h2 className="font-serif text-2xl font-semibold">{language === 'ja' ? 'カテゴリー' : 'Browse by category'}</h2>

                    <div className="my-6 flex flex-wrap gap-2">
                        {[['all', t.all], ...Object.entries(menu.categories).map(([key, value]) => [key, value[language]])].map(([key, label]) => (
                            <button key={key} type="button" aria-pressed={category === key} onClick={() => setCategory(key)}
                                className={`rounded-full border border-[#d8c8b6] px-4 py-2 text-sm font-medium ${category === key ? 'bg-[#73392f] text-white' : 'bg-[#fffaf2]'}`}>
                                {label}
                            </button>
                        ))}
                    </div>
                    <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                        {dishes.map((dish) => <DishCard key={dish.id} dish={dish} language={language} allergens={menu.allergens} />)}
                    </div>
                </section>

                {/* Hours always use Japan time, regardless of the visitor's location. */}
                <section className="mb-12 rounded-2xl bg-[#e9dfcf] p-6 sm:p-8">
                    <h2 className="font-serif text-3xl font-semibold">{t.hours}</h2>
                    <p className="mt-3">{t.lunchHours} 11:30–14:30 · {t.dinnerHours} 17:30–21:30</p>
                    <p className="mt-2 text-sm text-[#67574a]">{t.closed} {t.time}</p>
                </section>
            </main>
            <RestaurantFooter language={language} />
        </div>
    );
}
