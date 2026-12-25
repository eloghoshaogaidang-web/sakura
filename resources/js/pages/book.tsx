import RestaurantHeader, { type Language } from '@/components/RestaurantHeader';
import { Head, useForm } from '@inertiajs/react';
import { useEffect, useState } from 'react';

const labels = {
    en: {
        title: 'Book a table', intro: 'Reserve your table without creating an account.',
        date: 'Date', party: 'Party size', time: 'Available time', name: 'Your name',
        email: 'Email address', submit: 'Confirm booking', loading: 'Checking availability…',
        empty: 'No times available for this selection. Try another date or party size.',
        error: 'Could not check availability. Please change the date and try again.',
        choose: 'Choose a time', note: 'All times are Japan time (Asia/Tokyo). Book at least 2 hours ahead.',
    },
    ja: {
        title: '席を予約する', intro: 'アカウント登録なしで予約できます。',
        date: '日付', party: '人数', time: '空き時間', name: 'お名前',
        email: 'メールアドレス', submit: '予約を確定する', loading: '空き状況を確認中…',
        empty: '空き時間がありません。日付か人数を変更してください。',
        error: '空き状況を確認できませんでした。日付を変更してお試しください。',
        choose: '時間を選択', note: '時刻はすべて日本時間です。予約は開始2時間前までです。',
    },
};

const fieldStyle = 'mt-2 block w-full rounded-xl border border-[#d8c8b6] bg-[#fffaf2] px-4 py-3 text-[#382a22]';

export default function Book({ dates }: { dates: string[] }) {
    const [language, setLanguage] = useState<Language>('en');
    const t = labels[language];
    const form = useForm({
        date: dates[0] ?? '', party_size: '2', time: '', guest_name: '', email: '', language: 'en' as Language,
    });
    const [slots, setSlots] = useState<string[]>([]);
    const [status, setStatus] = useState<'loading' | 'ready' | 'error'>('loading');

    // Ask Laravel for current times whenever the date or party size changes.
    useEffect(() => {
        const controller = new AbortController();
        setSlots([]);
        form.setData('time', '');
        if (!form.data.date) {
            setStatus('ready');
            return () => controller.abort();
        }
        setStatus('loading');
        const query = new URLSearchParams({ date: form.data.date, party_size: form.data.party_size });
        fetch('/booking/slots?' + query, { signal: controller.signal, headers: { Accept: 'application/json' } })
            .then((response) => {
                if (!response.ok) throw new Error('Availability request failed');
                return response.json() as Promise<{ slots: string[] }>;
            })
            .then((result) => { setSlots(result.slots); setStatus('ready'); })
            .catch(() => { if (!controller.signal.aborted) setStatus('error'); });
        return () => controller.abort();
        // Only these two values determine the available times.
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [form.data.date, form.data.party_size]);

    return (
        <div lang={language} className="min-h-screen bg-[#f8f1e5] text-[#382a22]">
            <Head title={t.title} />
            <RestaurantHeader language={language} onLanguageChange={(next) => { setLanguage(next); form.setData('language', next); }} />
            <main className="mx-auto max-w-2xl px-5 py-10 sm:py-16">
                <h1 className="font-serif text-4xl font-semibold sm:text-5xl">{t.title}</h1>
                <p className="mt-3 text-lg text-[#67574a]">{t.intro}</p>
                <p className="mt-2 text-sm text-[#67574a]">{t.note}</p>
                {/* Laravel validates every field again when this form is submitted. */}
                <form className="mt-8 space-y-5 rounded-2xl border border-[#e5d8c8] bg-[#fffaf2] p-5 sm:p-8"
                    onSubmit={(event) => { event.preventDefault(); form.post('/booking'); }}>
                    <div className="grid gap-5 sm:grid-cols-2">
                        <label className="font-medium">{t.date}
                            <select className={fieldStyle} value={form.data.date} onChange={(e) => form.setData('date', e.target.value)}>
                                {dates.map((date) => <option key={date} value={date}>{date}</option>)}
                            </select>
                        </label>
                        <label className="font-medium">{t.party}
                            <select className={fieldStyle} value={form.data.party_size} onChange={(e) => form.setData('party_size', e.target.value)}>
                                {[1, 2, 3, 4, 5, 6].map((n) => <option key={n} value={n}>{n}</option>)}
                            </select>
                        </label>
                    </div>
                    {/* Only times returned by the server can be selected. */}
                    <fieldset>
                        <legend className="font-medium">{t.time}</legend>
                        {status === 'loading' && <p role="status" className="mt-2 text-sm">{t.loading}</p>}
                        {status === 'error' && <p role="alert" className="mt-2 text-sm text-red-700">{t.error}</p>}
                        {status === 'ready' && slots.length === 0 && <p className="mt-2 text-sm">{t.empty}</p>}
                        {status === 'ready' && slots.length > 0 && (
                            <div className="mt-3 flex flex-wrap gap-2">
                                {slots.map((time) => (
                                    <button key={time} type="button" aria-pressed={form.data.time === time}
                                        onClick={() => form.setData('time', time)}
                                        className={`min-h-11 rounded-full border border-[#d8c8b6] px-4 py-2 text-sm ${form.data.time === time ? 'bg-[#73392f] text-white' : ''}`}>
                                        {time}
                                    </button>
                                ))}
                            </div>
                        )}
                        {form.errors.time && <p role="alert" className="mt-2 text-sm text-red-700">{form.errors.time}</p>}
                    </fieldset>
                    <label className="block font-medium">{t.name}
                        <input className={fieldStyle} autoComplete="name" value={form.data.guest_name} onChange={(e) => form.setData('guest_name', e.target.value)} required />
                        {form.errors.guest_name && <span className="text-sm text-red-700">{form.errors.guest_name}</span>}
                    </label>
                    <label className="block font-medium">{t.email}
                        <input className={fieldStyle} type="email" autoComplete="email" value={form.data.email} onChange={(e) => form.setData('email', e.target.value)} required />
                        {form.errors.email && <span className="text-sm text-red-700">{form.errors.email}</span>}
                    </label>
                    <button disabled={form.processing || !form.data.time || status !== 'ready'} className="rounded-full bg-[#73392f] px-6 py-3 font-semibold text-white disabled:opacity-50">
                        {t.submit}
                    </button>
                </form>
            </main>
        </div>
    );
}
