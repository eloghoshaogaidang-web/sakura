import { type Dish, type RestaurantMenu } from '@/components/DishCard';
import { Head, router, useForm } from '@inertiajs/react';
import { useState, type FormEvent } from 'react';

type OrderSummary = { id: number; fulfillment: 'pickup' | 'delivery'; status: string; total: number; items: { name_en: string; quantity: number }[] };

type Booking = { id: number; time: string; party_size: number; cancelled: boolean };
type DishForm = {
    en: string;
    ja: string;
    category: string;
    price: string;
    allergens: string[];
    ask_staff: boolean;
    lunch_only: boolean;
    sold_out: boolean;
    image: string;
    image_source: string;
};

const field = 'mt-1 block w-full rounded-xl border border-[#d8c8b6] bg-white px-3 py-2 text-[#382a22]';
const primary = 'rounded-full bg-[#73392f] px-5 py-2 font-semibold text-white disabled:opacity-50';

// This form saves to the same database that supplies the public menu.
function DishEditor({ dish, menu, onSaved, onClose }: { dish: Dish | null; menu: RestaurantMenu; onSaved: () => void; onClose: () => void }) {
    const form = useForm<DishForm>({
        en: dish?.en ?? '', ja: dish?.ja ?? '', category: dish?.category ?? Object.keys(menu.categories)[0],
        price: dish ? String(dish.price) : '', allergens: dish?.allergens ?? [],
        ask_staff: dish?.ask_staff ?? false, lunch_only: dish?.lunch_only ?? false,
        sold_out: dish?.sold_out ?? false, image: dish?.image ?? '', image_source: dish?.image_source ?? '',
    });

    function submit(event: FormEvent) {
        event.preventDefault();
        const options = { onSuccess: onSaved };
        if (dish) form.put('/admin/dishes/' + encodeURIComponent(dish.id), options);
        else form.post('/admin/dishes', options);
    }

    function toggleAllergen(key: string) {
        form.setData('allergens', form.data.allergens.includes(key)
            ? form.data.allergens.filter((item) => item !== key) : [...form.data.allergens, key]);
    }

    return (
        <form onSubmit={submit} className="space-y-4 rounded-2xl border border-[#e5d8c8] bg-[#fffaf2] p-5 sm:p-7">
            <h2 className="font-serif text-2xl font-semibold">{dish ? 'Edit dish' : 'Add a dish'}</h2>
            <div className="grid gap-4 sm:grid-cols-2">
                <label className="font-medium">English name
                    <input className={field} required value={form.data.en} onChange={(e) => form.setData('en', e.target.value)} />
                </label>
                <label className="font-medium">Japanese name
                    <input className={field} required value={form.data.ja} onChange={(e) => form.setData('ja', e.target.value)} />
                </label>
                <label className="font-medium">Category
                    <select className={field} value={form.data.category} onChange={(e) => form.setData('category', e.target.value)}>
                        {Object.entries(menu.categories).map(([key, label]) => <option key={key} value={key}>{label.en}</option>)}
                    </select>
                </label>
                <label className="font-medium">Price in yen, including tax
                    <input className={field} type="number" min="0" required value={form.data.price} onChange={(e) => form.setData('price', e.target.value)} />
                </label>
            </div>
            {/* Allergens are selected from the restaurant's existing list. */}
            <fieldset>
                <legend className="font-medium">Allergens</legend>
                <div className="mt-2 flex flex-wrap gap-3">
                    {Object.entries(menu.allergens).map(([key, label]) => (
                        <label key={key} className="flex items-center gap-2 text-sm">
                            <input type="checkbox" checked={form.data.allergens.includes(key)} onChange={() => toggleAllergen(key)} />
                            {key} · {label}
                        </label>
                    ))}
                </div>
            </fieldset>
            <div className="flex flex-wrap gap-4">
                {([['ask_staff', 'Allergens vary daily'], ['lunch_only', 'Lunch only'], ['sold_out', 'Sold out']] as const).map(([key, label]) => (
                    <label key={key} className="flex items-center gap-2 text-sm">
                        <input type="checkbox" checked={form.data[key]} onChange={(e) => form.setData(key, e.target.checked)} />{label}
                    </label>
                ))}
            </div>
            <label className="block font-medium">Photo path (optional)
                <input className={field} placeholder="/images/dish.jpg" value={form.data.image} onChange={(e) => form.setData('image', e.target.value)} />
            </label>
            <label className="block font-medium">Photo source (optional)
                <input className={field} value={form.data.image_source} onChange={(e) => form.setData('image_source', e.target.value)} />
            </label>
            {Object.values(form.errors).map((error, index) => <p key={index} role="alert" className="text-sm text-red-700">{error}</p>)}
            <div className="flex flex-wrap gap-3">
                <button disabled={form.processing} className={primary}>Save dish</button>
                <button type="button" onClick={onClose} className="rounded-full border border-[#d8c8b6] px-5 py-2">Close</button>
            </div>
        </form>
    );
}

export default function AdminDashboard({ date, bookings, menu, orders }: { date: string; bookings: Booking[]; menu: RestaurantMenu; orders: OrderSummary[] }) {
    const [tab, setTab] = useState<'dishes' | 'bookings' | 'orders'>('dishes');
    const [editor, setEditor] = useState<Dish | 'new' | null>(null);
    const [notice, setNotice] = useState('');

    function remove(dish: Dish) {
        if (!window.confirm('Remove ' + dish.en + ' from the menu?')) return;
        router.delete('/admin/dishes/' + encodeURIComponent(dish.id), {
            onSuccess: () => { setEditor(null); setNotice('Dish removed.'); },
        });
    }

    function changeDate(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();
        const data = new FormData(event.currentTarget);
        router.get('/admin', { date: String(data.get('date')) }, { preserveState: true, replace: true });
    }

    return (
        <div className="min-h-screen bg-[#f8f1e5] text-[#382a22]">
            <Head title="Local management" />
            <header className="border-b border-[#e5d8c8]">
                <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-5 py-5 sm:px-8">
                    <a href="/" className="text-xl font-bold text-[#73392f]">桜 Sakura Table</a>
                    <a href="/menu" className="font-semibold text-[#73392f] underline">View public menu</a>
                </div>
            </header>
            <main className="mx-auto max-w-6xl px-5 py-10 sm:px-8">
                <p className="inline-block rounded-full bg-[#e9dfcf] px-4 py-1 text-sm font-semibold text-[#73392f]">Local development</p>
                <h1 className="mt-4 font-serif text-4xl font-semibold">Restaurant management</h1>
                <p className="mt-2 text-[#67574a]">This page has no staff restrictions yet. Keep it on your local development site.</p>
                <div className="my-7 flex flex-wrap gap-3">
                    {(['dishes', 'bookings', 'orders'] as const).map((item) => (
                        <button key={item} type="button" aria-pressed={tab === item} onClick={() => setTab(item)}
                            className={`rounded-full border border-[#d8c8b6] px-5 py-2 font-semibold ${tab === item ? 'bg-[#73392f] text-white' : 'bg-[#fffaf2]'}`}>
                            {item === 'dishes' ? 'Menu dishes' : item === 'bookings' ? 'Reservations' : 'Orders'}
                        </button>
                    ))}
                </div>
                {notice && <p role="status" className="mb-4 text-sm font-semibold text-[#73392f]">{notice}</p>}
                {tab === 'dishes' ? (
                    <section>
                        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
                            <h2 className="font-serif text-3xl font-semibold">Menu dishes</h2>
                            <button className={primary} onClick={() => { setEditor('new'); setNotice(''); }}>Add dish</button>
                        </div>
                        {editor && <div className="mb-6"><DishEditor key={editor === 'new' ? 'new' : editor.id}
                            dish={editor === 'new' ? null : editor} menu={menu}
                            onSaved={() => { setEditor(null); setNotice('Changes saved to the menu.'); }} onClose={() => setEditor(null)} /></div>}
                        <div className="divide-y divide-[#e5d8c8] rounded-2xl border border-[#e5d8c8] bg-[#fffaf2] px-5">
                            {menu.dishes.map((dish) => (
                                <article key={dish.id} className="flex flex-wrap items-center justify-between gap-3 py-4">
                                    <div><h3 className="font-semibold">{dish.en} · {dish.ja}</h3>
                                        <p className="text-sm text-[#67574a]">¥{dish.price.toLocaleString('ja-JP')} · {dish.sold_out ? 'Sold out' : 'Available'}</p>
                                    </div>
                                    <div className="flex gap-3">
                                        <button type="button" onClick={() => { setEditor(dish); setNotice(''); }} className="font-semibold text-[#73392f] underline">Edit</button>
                                        <button type="button" onClick={() => remove(dish)} className="font-semibold text-red-700 underline">Remove</button>
                                    </div>
                                </article>
                            ))}
                        </div>
                    </section>
                ) : tab === 'orders' ? (
                    <section className="rounded-2xl border border-[#e5d8c8] bg-[#fffaf2] p-5 sm:p-7">
                        <h2 className="font-serif text-3xl font-semibold">Recent orders</h2>
                        <p className="mt-2 text-sm text-[#67574a]">Local summaries omit customer contact and address details.</p>
                        {orders.length === 0 ? <p className="mt-5">No orders yet.</p> : (
                            <div className="mt-4 divide-y divide-[#e5d8c8]">
                                {orders.map((order) => (
                                    <article key={order.id} className="py-4">
                                        <h3 className="font-semibold">#{order.id} · {order.fulfillment} · {order.status}</h3>
                                        <p className="mt-1 text-sm text-[#67574a]">{order.items.map((item) => item.name_en + ' × ' + item.quantity).join(', ')}</p>
                                        <p className="mt-1 font-semibold">¥{order.total.toLocaleString('ja-JP')}</p>
                                    </article>
                                ))}
                            </div>
                        )}
                    </section>
                ) : (
                    <section className="rounded-2xl border border-[#e5d8c8] bg-[#fffaf2] p-5 sm:p-7">
                        <h2 className="font-serif text-3xl font-semibold">Daily reservations</h2>
                        <form onSubmit={changeDate} className="my-5 flex flex-wrap items-end gap-3">
                            <label className="font-medium">Date in Japan
                                <input key={date} name="date" type="date" defaultValue={date} required className={field} />
                            </label>
                            <button className={primary}>View date</button>
                        </form>
                        <p className="text-sm text-[#67574a]">Guest names and emails are hidden in this local view.</p>
                        {bookings.length === 0 ? <p className="mt-5">No reservations for this date.</p> : (
                            <div className="mt-4 divide-y divide-[#e5d8c8]">
                                {bookings.map((booking) => (
                                    <div key={booking.id} className="flex flex-wrap justify-between gap-3 py-4">
                                        <span className="font-semibold text-[#73392f]">{booking.time} JST</span>
                                        <span>{booking.party_size} guests</span>
                                        <span>{booking.cancelled ? 'Cancelled' : 'Confirmed'}</span>
                                    </div>
                                ))}
                            </div>
                        )}
                    </section>
                )}
            </main>
        </div>
    );
}
