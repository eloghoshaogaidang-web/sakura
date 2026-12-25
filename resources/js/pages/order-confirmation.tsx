import { Head } from '@inertiajs/react';

type Order = {
    id: number;
    nickname: string;
    fulfillment: 'pickup' | 'delivery';
    status: string;
    subtotal: number;
    delivery_fee: number;
    total: number;
    language: 'en' | 'ja';
    items: { name_en: string; name_ja: string; quantity: number; unit_price: number; line_total: number }[];
};

const yen = (amount: number) => '¥' + amount.toLocaleString('ja-JP');

// The receipt displays the saved order, without showing the guest's address.
export default function OrderConfirmation({ order }: { order: Order }) {
    const ja = order.language === 'ja';
    return (
        <main lang={order.language} className="min-h-screen bg-[#f8f1e5] px-5 py-16 text-[#382a22]">
            <Head title={ja ? '注文受付' : 'Order received'} />
            <section className="mx-auto max-w-lg rounded-2xl bg-[#fffaf2] p-6 sm:p-8">
                <p className="font-semibold text-[#73392f]">桜 Sakura Table</p>
                <h1 className="mt-3 font-serif text-4xl font-semibold">{ja ? '注文を受け付けました' : 'Order received'}</h1>
                <p className="mt-3 text-[#67574a]">{ja ? '店舗で確認後、注文が確定します。' : 'Your order is pending restaurant review.'}</p>
                <div className="mt-5 space-y-2 rounded-xl bg-[#f8f1e5] p-4">
                    <p>{ja ? 'ニックネーム' : 'Nickname'} · {order.nickname}</p>
                    <p>{ja ? '注文番号' : 'Order reference'} · #{order.id}</p>
                    <p>{ja ? '受け取り方法' : 'Method'} · {order.fulfillment === 'pickup' ? (ja ? '店頭受取' : 'Pickup') : (ja ? '配達' : 'Delivery')}</p>
                </div>
                <div className="mt-5 space-y-2">
                    {order.items.map((item, index) => (
                        <p key={index} className="flex justify-between gap-3 text-sm">
                            <span>{ja ? item.name_ja : item.name_en} × {item.quantity}</span><span>{yen(item.line_total)}</span>
                        </p>
                    ))}
                    <p className="flex justify-between text-sm"><span>{ja ? '配達料' : 'Delivery fee'}</span><span>{yen(order.delivery_fee)}</span></p>
                    <p className="flex justify-between border-t border-[#e5d8c8] pt-3 text-xl font-semibold"><span>{ja ? '合計' : 'Total'}</span><span>{yen(order.total)}</span></p>
                </div>
                <a href="/" className="mt-6 inline-block rounded-full bg-[#73392f] px-5 py-3 font-semibold text-white">{ja ? 'ホームへ' : 'Back to home'}</a>
            </section>
        </main>
    );
}
