import { Head, useForm } from '@inertiajs/react';

type Booking = {
    date: string;
    time: string;
    party_size: number;
    language: 'en' | 'ja';
    cancelled: boolean;
    can_cancel: boolean;
};

// Opening a link only reviews the booking. The button confirms cancellation.
export default function BookingCancel({ booking, cancelUrl }: { booking: Booking; cancelUrl: string }) {
    const ja = booking.language === 'ja';
    const form = useForm({});

    const title = booking.cancelled
        ? (ja ? 'キャンセル完了' : 'Booking cancelled')
        : (ja ? '予約のキャンセル' : 'Review cancellation');

    return (
        <main lang={booking.language} className="min-h-screen bg-[#f8f1e5] px-5 py-16 text-[#382a22]">
            <Head title={title} />
            <section className="mx-auto max-w-lg rounded-2xl bg-[#fffaf2] p-6 sm:p-8">
                <p className="font-semibold text-[#73392f]">桜 Sakura Table</p>
                <h1 className="mt-3 font-serif text-4xl font-semibold">{title}</h1>
                <p className="mt-4">
                    {booking.cancelled
                        ? (ja ? '予約をキャンセルしました。' : 'Your reservation has been cancelled.')
                        : booking.can_cancel
                            ? (ja ? 'この予約をキャンセルしますか？' : 'Would you like to cancel this reservation?')
                            : (ja ? '開始24時間前を過ぎているため、オンラインではキャンセルできません。' : 'Online cancellation closes 24 hours before the booking. Please contact the restaurant for help.')}
                </p>
                <dl className="mt-6 space-y-2 rounded-xl bg-[#f8f1e5] p-4">
                    <div><dt className="inline font-semibold">{ja ? '日付' : 'Date'} · </dt><dd className="inline">{booking.date}</dd></div>
                    <div><dt className="inline font-semibold">{ja ? '時間' : 'Time'} · </dt><dd className="inline">{booking.time} {ja ? '日本時間' : 'Japan time'}</dd></div>
                    <div><dt className="inline font-semibold">{ja ? '人数' : 'Guests'} · </dt><dd className="inline">{booking.party_size}</dd></div>
                </dl>
                <div className="mt-6 flex flex-wrap gap-3">
                    {booking.can_cancel && (
                        <button type="button" disabled={form.processing} onClick={() => form.post(cancelUrl)}
                            className="rounded-full bg-[#73392f] px-5 py-3 font-semibold text-white disabled:opacity-50">
                            {ja ? 'キャンセルを確定' : 'Confirm cancellation'}
                        </button>
                    )}
                    <a href="/" className="rounded-full border border-[#73392f] px-5 py-3 font-semibold text-[#73392f]">{ja ? 'ホームへ' : 'Back to home'}</a>
                </div>
            </section>
        </main>
    );
}
