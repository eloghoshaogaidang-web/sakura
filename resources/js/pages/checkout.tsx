import RestaurantFooter from '@/components/RestaurantFooter';
import RestaurantHeader, { type Language } from '@/components/RestaurantHeader';
import { type RestaurantMenu } from '@/components/DishCard';
import { useNickname } from '@/hooks/use-nickname';
import { useCart } from '@/hooks/use-cart';
import { Head, useForm } from '@inertiajs/react';
import { useState, type FormEvent } from 'react';

type CheckoutForm = {
    fulfillment: 'pickup' | 'delivery';
    nickname: string;
    customer_name: string;
    email: string;
    phone: string;
    postal_code: string;
    delivery_address: string;
    notes: string;
    language: Language;
    expected_total: number;
    items: { id: string; quantity: number }[];
};

const field = 'mt-2 block w-full rounded-xl border border-[#d8c8b6] bg-white px-4 py-3 text-[#382a22]';
const yen = (amount: number) => '¥' + amount.toLocaleString('ja-JP');

export default function Checkout({ menu, deliveryFee }: { menu: RestaurantMenu; deliveryFee: number }) {
    const [language, setLanguage] = useState<Language>('en');
    const cart = useCart();
    const { nickname } = useNickname();
    const ja = language === 'ja';
    const rows = Object.entries(cart.items).map(([id, quantity]) => ({
        id, quantity, dish: menu.dishes.find((dish) => dish.id === id),
    }));
    const available = rows.length > 0 && rows.every((row) => row.dish && !row.dish.sold_out);
    const subtotal = rows.reduce((sum, row) => sum + (row.dish && !row.dish.sold_out ? row.dish.price * row.quantity : 0), 0);
    const form = useForm<CheckoutForm>({
        fulfillment: 'pickup', nickname, customer_name: '', email: '', phone: '',
        postal_code: '', delivery_address: '', notes: '', language: 'en',
        expected_total: 0, items: [],
    });
    const fee = form.data.fulfillment === 'delivery' ? deliveryFee : 0;

    // Send quantities and the displayed total. Laravel calculates the actual prices again.
    function submit(event: FormEvent) {
        event.preventDefault();
        if (!available) return;
        const purchased = { ...cart.items };
        form.transform((data) => ({
            ...data, language, expected_total: subtotal + fee,
            items: Object.entries(purchased).map(([id, quantity]) => ({ id, quantity })),
        }));
        form.post('/checkout', {
            onSuccess: (page) => {
                if (page.component === 'order-confirmation') cart.removePurchased(purchased);
            },
        });
    }

    return (
        <div lang={language} className="flex min-h-screen flex-col bg-[#f8f1e5] text-[#382a22]">
            <Head title={ja ? '注文手続き' : 'Checkout'} />
            <RestaurantHeader language={language} onLanguageChange={setLanguage} />
            <main className="mx-auto w-full max-w-5xl flex-1 px-5 py-10 sm:px-8 sm:py-16">
                <a href="/cart" className="text-sm font-semibold text-[#73392f] underline">← {ja ? 'カートに戻る' : 'Back to cart'}</a>
                <h1 className="mt-4 font-serif text-4xl font-semibold sm:text-5xl">{ja ? '注文手続き' : 'Checkout'}</h1>
                {!available ? (
                    <p className="mt-6 rounded-2xl bg-[#fffaf2] p-6">{ja ? 'カートを確認してください。' : 'Your cart is empty or contains an unavailable dish. Please update it before checkout.'}</p>
                ) : (
                    <div className="mt-8 grid gap-6 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,0.8fr)] md:items-start">
                        {/* Choose how the order will be collected and enter contact details. */}
                        <form onSubmit={submit} className="space-y-5 rounded-2xl border border-[#e5d8c8] bg-[#fffaf2] p-5 sm:p-7">
                            <fieldset>
                                <legend className="font-serif text-2xl font-semibold">{ja ? '受け取り方法' : 'Pickup or delivery'}</legend>
                                <div className="mt-3 flex flex-wrap gap-4">
                                    {(['pickup', 'delivery'] as const).map((method) => (
                                        <label key={method} className="flex items-center gap-2 font-medium">
                                            <input type="radio" name="fulfillment" checked={form.data.fulfillment === method}
                                                onChange={() => form.setData('fulfillment', method)} />
                                            {method === 'pickup' ? (ja ? '店頭受取' : 'Pickup') : (ja ? '配達' : 'Delivery')}
                                        </label>
                                    ))}
                                </div>
                            </fieldset>
                            {/* The nickname appears on the order card and receipt. */}
                            <label className="block font-medium">{ja ? 'ニックネーム（任意）' : 'Nickname (optional)'}
                                <input className={field} maxLength={40} value={form.data.nickname} onChange={(e) => form.setData('nickname', e.target.value)} />
                                <span className="mt-1 block text-sm font-normal text-[#67574a]">{ja ? '空欄の場合は自動で作成します。' : 'Leave blank to generate a nickname.'}</span>
                            </label>
                            <label className="block font-medium">{ja ? 'お名前' : 'Contact name'}
                                <input className={field} autoComplete="name" required value={form.data.customer_name} onChange={(e) => form.setData('customer_name', e.target.value)} />
                            </label>
                            <label className="block font-medium">{ja ? 'メールアドレス' : 'Email address'}
                                <input className={field} type="email" autoComplete="email" required value={form.data.email} onChange={(e) => form.setData('email', e.target.value)} />
                            </label>
                            <label className="block font-medium">{ja ? '電話番号' : 'Phone number'}
                                <input className={field} type="tel" autoComplete="tel" required value={form.data.phone} onChange={(e) => form.setData('phone', e.target.value)} />
                            </label>
                            {/* Delivery needs an address. Pickup orders do not save it. */}
                            {form.data.fulfillment === 'delivery' && (
                                <>
                                    <label className="block font-medium">{ja ? '郵便番号' : 'Postal code'}
                                        <input className={field} autoComplete="postal-code" required value={form.data.postal_code} onChange={(e) => form.setData('postal_code', e.target.value)} />
                                    </label>
                                    <label className="block font-medium">{ja ? '配達先住所' : 'Delivery address'}
                                        <textarea className={field} autoComplete="street-address" required value={form.data.delivery_address} onChange={(e) => form.setData('delivery_address', e.target.value)} />
                                    </label>
                                </>
                            )}
                            <label className="block font-medium">{ja ? '備考（任意）' : 'Order notes (optional)'}
                                <textarea className={field} value={form.data.notes} onChange={(e) => form.setData('notes', e.target.value)} />
                            </label>
                            {Object.values(form.errors).map((error, index) => <p key={index} role="alert" className="text-sm text-red-700">{error}</p>)}
                            <button disabled={form.processing} className="w-full rounded-full bg-[#73392f] px-6 py-3 font-semibold text-white disabled:opacity-50">
                                {form.processing ? (ja ? '送信中…' : 'Submitting…') : (ja ? '注文を送信' : 'Place order')}
                            </button>
                            <p className="text-sm text-[#67574a]">{ja ? 'オンライン決済はありません。受取時または配達時にお支払いください。' : 'No online payment is taken. Pay at pickup or on delivery.'}</p>
                        </form>
                        {/* The server checks this total against the current menu before saving. */}
                        <aside className="rounded-2xl bg-[#e9dfcf] p-6">
                            <h2 className="font-serif text-2xl font-semibold">{ja ? '注文内容' : 'Order summary'}</h2>
                            <div className="mt-4 space-y-3">
                                {rows.map(({ id, quantity, dish }) => dish && (
                                    <div key={id} className="flex justify-between gap-3 text-sm">
                                        <span>{dish[language]} × {quantity}</span><span>{yen(dish.price * quantity)}</span>
                                    </div>
                                ))}
                            </div>
                            <div className="mt-5 space-y-2 border-t border-[#d8c8b6] pt-4 text-sm">
                                <p className="flex justify-between"><span>{ja ? '小計（税込）' : 'Subtotal incl. tax'}</span><span>{yen(subtotal)}</span></p>
                                <p className="flex justify-between"><span>{ja ? '配達料' : 'Delivery fee'}</span><span>{yen(fee)}</span></p>
                            </div>
                            <p className="mt-4 flex justify-between border-t border-[#d8c8b6] pt-4 text-xl font-semibold"><span>{ja ? '合計' : 'Total'}</span><span>{yen(subtotal + fee)}</span></p>
                        </aside>
                    </div>
                )}
            </main>
            <RestaurantFooter language={language} />
        </div>
    );
}
