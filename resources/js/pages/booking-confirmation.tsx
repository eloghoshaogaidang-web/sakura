import { Head } from '@inertiajs/react';

type Booking = {
    date: string;
    time: string;
    party_size: number;
    language: 'en' | 'ja';
    email_sent: boolean;
    cancel_url: string;
};

// Show the saved booking and a link to review cancellation.
export default function BookingConfirmation({ booking }: { booking: Booking }) {
    const ja = booking.language === 'ja';

    return (
        <main lang={booking.language} className="min-h-screen bg-[#f8f1e5] px-5 py-16 text-[#382a22]">
            <Head title={ja ? '予約確認' : 'Booking confirmed'} />
            <section className="mx-auto max-w-lg rounded-2xl bg-[#fffaf2] p-6 sm:p-8">
                <p className="font-semibold text-[#73392f]">桜 Sakura Table</p>
                <h1 className="mt-3 font-serif text-4xl font-semibold">{ja ? '予約が確定しました' : 'Booking confirmed'}</h1>
                <p className="mt-4">{ja ? 'ご予約ありがとうございます。' : 'Your table has been reserved. Thank you for booking with us.'}</p>
                <dl className="mt-6 space-y-2 rounded-xl bg-[#f8f1e5] p-4">
                    <div><dt className="inline font-semibold">{ja ? '日付' : 'Date'} · </dt><dd className="inline">{booking.date}</dd></div>
                    <div><dt className="inline font-semibold">{ja ? '時間' : 'Time'} · </dt><dd className="inline">{booking.time} {ja ? '日本時間' : 'Japan time'}</dd></div>
                    <div><dt className="inline font-semibold">{ja ? '人数' : 'Guests'} · </dt><dd className="inline">{booking.party_size}</dd></div>
                </dl>
                <p className="mt-5 text-sm text-[#67574a]">
                    {booking.email_sent
                        ? (ja ? '確認メールを送信処理しました。' : 'Your confirmation email has been processed.')
                        : (ja ? 'メールを送信できませんでした。キャンセルリンクを保存してください。' : 'The email could not be sent. Please save the cancellation link below.')}
                </p>
                <p className="mt-2 text-sm text-[#67574a]">{ja ? 'オンラインキャンセルは開始24時間前までです。' : 'Online cancellation is available up to 24 hours before the booking.'}</p>
                <div className="mt-6 flex flex-wrap gap-3">
                    <a href={booking.cancel_url} className="rounded-full border border-[#73392f] px-5 py-3 font-semibold text-[#73392f]">{ja ? 'キャンセルを確認' : 'Review cancellation'}</a>
                    <a href="/" className="rounded-full bg-[#73392f] px-5 py-3 font-semibold text-white">{ja ? 'ホームへ' : 'Back to home'}</a>
                </div>
            </section>
        </main>
    );
}
