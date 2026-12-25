import { type Dish, type RestaurantMenu } from '@/components/DishCard';
import { Head, router, useForm } from '@inertiajs/react';
import { useState, type FormEvent } from 'react';

// These fields describe one saved order and its receipt.
type OrderSummary = {
    id: number; nickname: string; fulfillment: 'pickup' | 'delivery'; status: string; next_status: string | null; total: number;
    ordered_at: string | null; subtotal: number; delivery_fee: number;
    items: { name_en: string; quantity: number; unit_price: number; line_total: number }[];
};

type OrderFilters = { order_date: string; order_status: string; order_type: string };
type DashboardTab = 'dishes' | 'bookings' | 'orders';
const emptyOrderFilters: OrderFilters = { order_date: '', order_status: '', order_type: '' };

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

// The form sends filters to Laravel so older matching orders can be found too.
function OrderFilterForm({ filters }: { filters: OrderFilters }) {
    const [draft, setDraft] = useState(filters);

    function apply(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();
        router.get('/admin', { tab: 'orders', ...draft }, { preserveState: true, preserveScroll: true, replace: true });
    }

    function clear() {
        setDraft(emptyOrderFilters);
        router.get('/admin', { tab: 'orders' }, { preserveState: true, preserveScroll: true, replace: true });
    }

    return (
        <form onSubmit={apply} className="my-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            <label className="min-w-0 font-medium">Order date (Japan time)
                <input type="date" className={field} value={draft.order_date}
                    onChange={(event) => setDraft({ ...draft, order_date: event.target.value })} />
            </label>
            <label className="min-w-0 font-medium">Status
                <select className={field} value={draft.order_status}
                    onChange={(event) => setDraft({ ...draft, order_status: event.target.value })}>
                    <option value="">All statuses</option>
                    {['pending', 'preparing', 'ready', 'completed'].map((status) =>
                        <option key={status} value={status}>{status[0].toUpperCase() + status.slice(1)}</option>)}
                </select>
            </label>
            <label className="min-w-0 font-medium">Order type
                <select className={field} value={draft.order_type}
                    onChange={(event) => setDraft({ ...draft, order_type: event.target.value })}>
                    <option value="">All types</option>
                    <option value="pickup">Pickup</option>
                    <option value="delivery">Delivery</option>
                </select>
            </label>
            <div className="flex flex-wrap gap-3 sm:col-span-2 lg:col-span-3">
                <button className={primary}>Apply filters</button>
                <button type="button" onClick={clear} className="rounded-full border border-[#d8c8b6] px-5 py-2 font-semibold">Clear filters</button>
            </div>
        </form>
    );
}

// Each card opens its own itemized receipt without leaving the dashboard.
function OrderCard({ order, filters }: { order: OrderSummary; filters: OrderFilters }) {
    const [expanded, setExpanded] = useState(false);
    const [updating, setUpdating] = useState(false);
    const [error, setError] = useState('');

    // Save the next kitchen stage, then refresh the dashboard with the saved status.
    function advanceStatus() {
        if (!order.next_status || updating) return;
        setError('');
        // Return to the same filtered list after the status changes.
        const query = new URLSearchParams({ tab: 'orders', ...filters });
        router.patch('/admin/orders/' + order.id + '/status?' + query, { status: order.next_status }, {
            preserveScroll: true,
            onStart: () => setUpdating(true),
            onFinish: () => setUpdating(false),
            onError: (errors) => setError(errors.status || 'Could not update the order. Please try again.'),
        });
    }
    const yen = (amount: number) => '¥' + amount.toLocaleString('ja-JP');

    return (
        <article className="rounded-2xl border border-[#e5d8c8] bg-white/60 p-4 sm:p-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                    <h3 className="text-lg font-semibold">Order #{order.id}</h3>
                    <p className="text-sm font-medium text-[#73392f]">{order.nickname}</p>
                    <p className="text-sm text-[#67574a]">{order.ordered_at ? order.ordered_at + ' JST' : 'Time unavailable'}</p>
                </div>
                <div className="flex flex-wrap gap-2 text-sm font-semibold">
                    <span className="rounded-full bg-[#e9dfcf] px-3 py-1 capitalize">{order.fulfillment}</span>
                    <span className="rounded-full bg-[#f1e3d5] px-3 py-1 capitalize">{order.status}</span>
                </div>
            </div>
            <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
                <span className="font-semibold">{yen(order.total)}</span>
                <button type="button" aria-expanded={expanded} onClick={() => setExpanded(!expanded)}
                    className="font-semibold text-[#73392f] underline">
                    {expanded ? 'Hide details' : 'View details'}
                </button>
            </div>
            {/* Only the next stage is offered, so an order cannot skip a kitchen step. */}
            {order.next_status && (
                <div className="mt-3">
                    <button type="button" disabled={updating} onClick={advanceStatus}
                        className="rounded-full bg-[#73392f] px-4 py-2 text-sm font-semibold text-white disabled:opacity-50">
                        {updating ? 'Saving…' : 'Mark as ' + order.next_status}
                    </button>
                </div>
            )}
            {error && <p role="alert" className="mt-2 text-sm text-red-700">{error}</p>}
            {/* Saved prices stay the same even if the menu changes later. */}
            {expanded && (
                <div className="mt-4 border-t border-[#e5d8c8] pt-4">
                    <h4 className="font-semibold">Items</h4>
                    <ul className="mt-2 divide-y divide-[#e5d8c8]">
                        {order.items.map((item, index) => (
                            <li key={index} className="flex justify-between gap-3 py-2 text-sm">
                                <span>{item.name_en} × {item.quantity} <span className="text-[#67574a]">({yen(item.unit_price)} each)</span></span>
                                <span className="shrink-0 font-medium">{yen(item.line_total)}</span>
                            </li>
                        ))}
                    </ul>
                    <div className="mt-3 space-y-1 border-t border-[#e5d8c8] pt-3 text-sm">
                        <p className="flex justify-between"><span>Subtotal</span><span>{yen(order.subtotal)}</span></p>
                        <p className="flex justify-between"><span>Delivery fee</span><span>{yen(order.delivery_fee)}</span></p>
                        <p className="flex justify-between font-semibold"><span>Total</span><span>{yen(order.total)}</span></p>
                    </div>
                </div>
            )}
        </article>
    );
}

export default function AdminDashboard({ date, bookings, menu, orders, activeTab, orderFilters }: {
    date: string; bookings: Booking[]; menu: RestaurantMenu; orders: OrderSummary[];
    activeTab: DashboardTab; orderFilters: OrderFilters;
}) {
    const [tab, setTab] = useState<DashboardTab>(activeTab);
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
                        <OrderFilterForm key={Object.values(orderFilters).join('|')} filters={orderFilters} />
                        <p className="text-sm text-[#67574a]">Showing up to 50 most recent matching orders.</p>
                        {orders.length === 0 ? <p className="mt-5">No orders match these filters.</p> : (
                            <div className="mt-4 grid gap-3">
                                {orders.map((order) => <OrderCard key={order.id} order={order} filters={orderFilters} />)}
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
