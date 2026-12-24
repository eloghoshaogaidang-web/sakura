import { useCart } from '@/hooks/use-cart';
import DishIllustration from '@/components/DishIllustration';

export type Dish = {
    id: string;
    category: string;
    en: string;
    ja: string;
    price: number;
    allergens: string[];
    ask_staff?: boolean;
    lunch_only?: boolean;
    sold_out?: boolean;
    image?: string;
    image_source?: string;
};

export type RestaurantMenu = {
    allergens: Record<string, string>;
    categories: Record<string, Record<'en' | 'ja', string>>;
    dishes: Dish[];
};

// Reuse the same dish card on the home page and the full menu.
export default function DishCard({ dish, language, allergens }: {
    dish: Dish;
    language: 'en' | 'ja';
    allergens: Record<string, string>;
}) {
    const cart = useCart();
    const quantity = cart.items[dish.id] ?? 0;
    const labels = language === 'en'
        ? { allergens: 'Allergens', none: 'None listed', ask: 'Changes daily. Please ask staff.', lunch: 'Lunch only', art: 'Illustration' }
        : { allergens: 'アレルゲン', none: '記載なし', ask: '日替わりです。スタッフにお尋ねください。', lunch: 'ランチ限定', art: 'イラスト' };
    const names = dish.allergens.map((key) => language === 'ja' ? (allergens[key] ?? key) : key);

    return (
        <article className="overflow-hidden rounded-2xl border border-[#e5d8c8] bg-[#fffaf2]">
            {/* Show an illustration until a licensed photo is supplied for this dish. */}
            <div className="relative aspect-[16/9] bg-[#e9d9c3]">
                {dish.image ? <img src={dish.image} alt={dish[language]} className="h-full w-full object-cover" /> : (
                    <>
                        <DishIllustration category={dish.category} />
                        <span className="absolute bottom-2 right-3 text-xs text-[#6c5947]">{labels.art}</span>
                    </>
                )}
            </div>
            <div className="p-5">
                <div className="flex items-start justify-between gap-3">
                    <h3 className="text-lg font-semibold">{dish[language]}</h3>
                    <span className="shrink-0 font-semibold text-[#8c3d31]">¥{dish.price.toLocaleString('ja-JP')}</span>
                </div>
                {dish.sold_out && <p className="mt-2 text-sm font-semibold text-[#8c3d31]">{language === 'ja' ? '売り切れ' : 'Sold out'}</p>}
                {dish.lunch_only && <p className="mt-2 text-xs text-[#8c3d31]">{labels.lunch}</p>}
                <p className="mt-3 text-sm leading-6 text-[#67574a]">
                    <strong>{labels.allergens} · </strong>{dish.ask_staff ? labels.ask : names.length ? names.join(language === 'ja' ? '、' : ', ') : labels.none}
                </p>
                {/* Add the dish to the browser's cart. Sold-out dishes cannot be added. */}
                <button type="button" disabled={dish.sold_out || quantity >= 20} onClick={() => cart.add(dish.id)}
                    className="mt-4 w-full rounded-full bg-[#73392f] px-4 py-2 font-semibold text-white hover:bg-[#592b24] disabled:opacity-50">
                    {dish.sold_out ? (language === 'ja' ? '売り切れ' : 'Sold out')
                        : quantity >= 20 ? (language === 'ja' ? '数量上限' : 'Quantity limit reached')
                            : quantity > 0 ? (language === 'ja' ? 'もう一つ追加' : 'Add another') + ' · ' + quantity
                                : (language === 'ja' ? 'カートに追加' : 'Add to cart')}
                </button>
            </div>
        </article>
    );
}
