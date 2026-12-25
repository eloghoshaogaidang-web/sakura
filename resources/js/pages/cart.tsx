import DishIllustration from '@/components/DishIllustration';
import RestaurantFooter from '@/components/RestaurantFooter';
import RestaurantHeader, { type Language } from '@/components/RestaurantHeader';
import { type RestaurantMenu } from '@/components/DishCard';
import { useCart } from '@/hooks/use-cart';
import { Head } from '@inertiajs/react';
import { useState } from 'react';

export default function CartPage({ menu }: { menu: RestaurantMenu }) {
    const [language, setLanguage] = useState<Language>('en');
    const cart = useCart();
    const ja = language === 'ja';
    const rows = Object.entries(cart.items).map(([id, quantity]) => ({
        id, quantity, dish: menu.dishes.find((dish) => dish.id === id),
    }));
    // Sold-out or removed dishes do not contribute to the available subtotal.
    const subtotal = rows.reduce((sum, row) => sum + (row.dish && !row.dish.sold_out ? row.dish.price * row.quantity : 0), 0);
    const yen = (amount: number) => '¥' + amount.toLocaleString('ja-JP');

    return (
        <div lang={language} className="flex min-h-screen flex-col bg-[#f8f1e5] text-[#382a22]">
            <Head title={ja ? 'カート' : 'Your cart'} />
            <RestaurantHeader language={language} onLanguageChange={setLanguage} />
            <main className="mx-auto w-full max-w-4xl flex-1 px-5 py-10 sm:px-8 sm:py-16">
                <p className="text-xs font-bold tracking-[0.18em] text-[#8c3d31] uppercase">Sakura Table</p>
                <h1 className="mt-3 font-serif text-5xl font-semibold">{ja ? 'カート' : 'Your cart'}</h1>
                {rows.length === 0 ? (
                    <section className="mt-8 rounded-2xl border border-[#e5d8c8] bg-[#fffaf2] p-6">
                        <p>{ja ? 'カートは空です。' : 'Your cart is empty.'}</p>
                        <a href="/menu" className="mt-4 inline-block rounded-full bg-[#73392f] px-5 py-3 font-semibold text-white">{ja ? 'メニューを見る' : 'Browse menu'}</a>
                    </section>
                ) : (
                    <section className="mt-8 space-y-4">
                        {rows.map(({ id, quantity, dish }) => (
                            <article key={id} className="flex flex-wrap items-center gap-4 rounded-2xl border border-[#e5d8c8] bg-[#fffaf2] p-4 sm:p-5">
                                <div className="h-20 w-28 overflow-hidden rounded-xl bg-[#e9d9c3]">
                                    {dish?.image ? <img src={dish.image} alt="" className="h-full w-full object-cover" /> : <DishIllustration category={dish?.category ?? ''} />}
                                </div>
                                <div className="min-w-0 flex-1">
                                    <h2 className="font-semibold">{dish?.[language] ?? (ja ? '販売終了' : 'Dish no longer available')}</h2>
                                    <p className="text-sm text-[#67574a]">{dish ? yen(dish.price) : ''}</p>
                                    {(!dish || dish.sold_out) && <p className="text-sm font-semibold text-[#8c3d31]">{ja ? '現在購入できません' : 'Unavailable'}</p>}
                                </div>
                                {/* Quantity controls update the saved cart immediately. */}
                                <div className="flex items-center gap-3">
                                    <button type="button" aria-label={ja ? '数量を減らす' : 'Decrease quantity'} onClick={() => cart.setQuantity(id, quantity - 1)}
                                        className="h-11 w-11 rounded-full border border-[#d8c8b6]">−</button>
                                    <span aria-live="polite">{quantity}</span>
                                    <button type="button" aria-label={ja ? '数量を増やす' : 'Increase quantity'} disabled={quantity >= 20 || !dish || dish.sold_out}
                                        onClick={() => cart.setQuantity(id, quantity + 1)} className="h-11 w-11 rounded-full border border-[#d8c8b6] disabled:opacity-40">+</button>
                                    <button type="button" onClick={() => cart.remove(id)} className="text-sm font-semibold text-[#73392f] underline">{ja ? '削除' : 'Remove'}</button>
                                </div>
                            </article>
                        ))}
                        <div className="rounded-2xl bg-[#e9dfcf] p-6">
                            <p className="text-sm text-[#67574a]">{ja ? '税込小計' : 'Subtotal, including tax'}</p>
                            <p className="mt-1 font-serif text-3xl font-semibold">{yen(subtotal)}</p>
                            {rows.every((row) => row.dish && !row.dish.sold_out) ? (
                                <a href="/checkout" className="mt-4 inline-block rounded-full bg-[#73392f] px-5 py-3 font-semibold text-white">{ja ? '注文手続きへ' : 'Continue to checkout'}</a>
                            ) : (
                                <p className="mt-3 text-sm text-[#8c3d31]">{ja ? '販売できない商品を削除してください。' : 'Remove unavailable dishes before checkout.'}</p>
                            )}
                        </div>
                        <a href="/menu" className="inline-block font-semibold text-[#73392f] underline">{ja ? 'メニューに戻る' : 'Continue browsing'}</a>
                    </section>
                )}
            </main>
            <RestaurantFooter language={language} />
        </div>
    );
}
