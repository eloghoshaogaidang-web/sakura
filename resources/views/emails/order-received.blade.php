{{-- Blade escapes dish names and other order text for display. --}}
<!DOCTYPE html>
<html lang="{{ $order->language }}">
<body style="margin:0;background:#f8f1e5;color:#382a22;font-family:Arial,sans-serif">
    <div style="max-width:560px;margin:24px auto;padding:28px;background:#fffaf2;border-radius:16px">
        <p style="color:#73392f;font-weight:bold">桜 Sakura Table</p>
        @if ($order->language === 'ja')
            <h1>ご注文を受け付けました</h1>
            <p>注文番号 #{{ $order->id }}</p>
            <p>{{ $order->fulfillment === 'pickup' ? '店頭受取' : '配達' }} · 店舗で確認後、準備を開始します。</p>
        @else
            <h1>Order received</h1>
            <p>Order #{{ $order->id }}</p>
            <p>{{ $order->fulfillment === 'pickup' ? 'Pickup' : 'Delivery' }} · The restaurant will review your order.</p>
        @endif
        {{-- The receipt uses the prices saved at checkout. --}}
        @foreach ($order->items as $item)
            <p>{{ $order->language === 'ja' ? $item->name_ja : $item->name_en }} × {{ $item->quantity }}
                · ¥{{ number_format($item->line_total) }}</p>
        @endforeach
        <p>{{ $order->language === 'ja' ? '小計' : 'Subtotal' }} · ¥{{ number_format($order->subtotal) }}</p>
        <p>{{ $order->language === 'ja' ? '配達料' : 'Delivery fee' }} · ¥{{ number_format($order->delivery_fee) }}</p>
        <p><strong>{{ $order->language === 'ja' ? '合計' : 'Total' }} · ¥{{ number_format($order->total) }}</strong></p>
        <p>{{ $order->language === 'ja' ? 'お支払いは受取時または配達時にお願いします。' : 'Please pay at pickup or on delivery.' }}</p>
    </div>
</body>
</html>
