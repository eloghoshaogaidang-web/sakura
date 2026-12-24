{{-- Booking details are escaped automatically by Blade. --}}
<!DOCTYPE html>
<html lang="{{ $reservation->language }}">
<body style="margin:0;background:#f8f1e5;color:#382a22;font-family:Arial,sans-serif">
    <div style="max-width:560px;margin:24px auto;padding:28px;background:#fffaf2;border-radius:16px">
        <p style="color:#73392f;font-weight:bold">桜 Sakura Table</p>
        @if ($reservation->language === 'ja')
            <h1>ご予約が確定しました</h1>
            <p>{{ $reservation->guest_name }} 様、ご予約ありがとうございます。</p>
            <p>日付　{{ $reservation->booking_date }}<br>時間　{{ substr($reservation->start_time, 0, 5) }}（日本時間）<br>人数　{{ $reservation->party_size }} 名</p>
            <p>オンラインでのキャンセルは予約開始24時間前までです。</p>
            <a href="{{ $cancelUrl }}" style="display:inline-block;padding:12px 18px;background:#73392f;color:white;border-radius:8px">予約のキャンセルを確認</a>
        @else
            <h1>Booking confirmed</h1>
            <p>Thank you for booking with us, {{ $reservation->guest_name }}.</p>
            <p>Date: {{ $reservation->booking_date }}<br>Time: {{ substr($reservation->start_time, 0, 5) }} Japan time<br>Guests: {{ $reservation->party_size }}</p>
            <p>Online cancellation is available up to 24 hours before your booking.</p>
            <a href="{{ $cancelUrl }}" style="display:inline-block;padding:12px 18px;background:#73392f;color:white;border-radius:8px">Review cancellation</a>
        @endif
    </div>
</body>
</html>
