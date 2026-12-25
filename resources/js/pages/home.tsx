import DishIllustration from '@/components/DishIllustration';
import DishCard, { type RestaurantMenu } from '@/components/DishCard';
import RestaurantHeader, { type Language } from '@/components/RestaurantHeader';
import RestaurantFooter from '@/components/RestaurantFooter';
import { Head } from '@inertiajs/react';
import { useState } from 'react';

// Edit the home page wording in both languages here.
const copy = {
    en: {
        eyebrow: 'Kyoto · Japanese home cooking', title: 'Welcome to Sakura Table.',
        intro: 'A small Kyoto restaurant serving comforting Japanese dishes, made with care for your table.',
        book: 'Book a table', menu: 'Explore the menu', hours: 'Opening hours', lunch: 'Lunch', dinner: 'Dinner',
        closed: 'Closed Wednesdays and December 31 to January 3.', time: 'All times are Japan time.',
        dishes: 'Explore our dishes', dishesIntro: 'Discover our Japanese home cooking. Prices include tax.',
        visit: 'Plan your visit', visitIntro: 'Reserve a table without creating an account.',
        fullMenu: 'View full menu',
    },
    ja: {
        eyebrow: '京都 · 家庭料理', title: 'さくらテーブルへようこそ。',
        intro: '京都の小さな食堂で、心を込めた日本の家庭料理をお届けします。',
        book: '席を予約する', menu: 'メニューを見る', hours: '営業時間', lunch: 'ランチ', dinner: 'ディナー',
        closed: '水曜日、12月31日から1月3日まで休業。', time: '時刻はすべて日本時間です。',
        dishes: '料理のご紹介', dishesIntro: '日本の家庭料理をお楽しみください。価格は税込です。',
        visit: 'ご来店のご予約', visitIntro: 'アカウント登録なしで予約できます。',
        fullMenu: 'メニューをすべて見る',
    },
};

export default function Home({ menu }: { menu: RestaurantMenu }) {
    const [language, setLanguage] = useState<Language>('en');
    const t = copy[language];

    return (
        <div lang={language} className="flex min-h-screen flex-col bg-[#f8f1e5] text-[#382a22]">
            <Head title="Home" />
            <RestaurantHeader language={language} onLanguageChange={setLanguage} />
            <main className="mx-auto w-full max-w-6xl flex-1 px-5 sm:px-8">
                {/* Introduce the restaurant and link to booking and the full menu. */}
                <section className="grid grid-cols-1 items-center gap-8 py-8 sm:py-12 md:grid-cols-2 md:py-20">
                    <div className="min-w-0">
                        <p className="mb-4 text-xs font-bold uppercase tracking-[0.18em] text-[#8c3d31]">{t.eyebrow}</p>
                        <h1 className="font-serif text-4xl leading-tight font-semibold tracking-tight sm:text-5xl lg:text-6xl">{t.title}</h1>
                        <p className="mt-5 max-w-lg text-lg leading-8 text-[#67574a]">{t.intro}</p>
                        <div className="mt-7 flex flex-wrap gap-3">
                            <a href="/booking" className="rounded-full bg-[#73392f] px-6 py-3 font-semibold text-white hover:bg-[#592b24]">{t.book}</a>
                            <a href="/menu" className="rounded-full border border-[#73392f] px-6 py-3 font-semibold text-[#73392f]">{t.menu}</a>
                        </div>
                    </div>
                    <div className="overflow-hidden rounded-[2rem] bg-[#e9d9c3]">
                        <DishIllustration category="mains" />
                    </div>
                </section>

                {/* Show the menu's food illustrations or supplied photos on the home page. */}
                <section className="border-t border-[#e5d8c8] py-12">
                    <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
                        <div>
                            <h2 className="font-serif text-4xl font-semibold">{t.dishes}</h2>
                            <p className="mt-2 text-[#67574a]">{t.dishesIntro}</p>
                        </div>
                        <a href="/menu" className="font-semibold text-[#73392f] underline underline-offset-4">{t.fullMenu} →</a>
                    </div>
                    <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                        {menu.dishes.filter((dish) => ['fried-chicken', 'salmon', 'vegetable-curry'].includes(dish.id)).map((dish) => <DishCard key={dish.id} dish={dish} language={language} allergens={menu.allergens} />)}
                    </div>
                </section>

                {/* Opening hours and the booking reminder use Japan time. */}
                <section className="mb-8 rounded-2xl bg-[#e9dfcf] p-6 sm:p-8">
                    <h2 className="font-serif text-3xl font-semibold">{t.hours}</h2>
                    <p className="mt-3">{t.lunch} 11:30–14:30 · {t.dinner} 17:30–21:30</p>
                    <p className="mt-2 text-sm text-[#67574a]">{t.closed} {t.time}</p>
                </section>
                <section className="mb-12 rounded-2xl bg-[#fffaf2] p-6 sm:p-8">
                    <h2 className="font-serif text-3xl font-semibold">{t.visit}</h2>
                    <p className="mt-2 text-[#67574a]">{t.visitIntro}</p>
                    <a href="/booking" className="mt-4 inline-block rounded-full bg-[#73392f] px-6 py-3 font-semibold text-white">{t.book}</a>
                </section>
            </main>
            <RestaurantFooter language={language} />
        </div>
    );
}
