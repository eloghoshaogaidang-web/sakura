<?php

namespace App\Http\Controllers;

use App\Models\FoodOrder;
use App\Services\OrderConfirmation;
use App\Services\PlaceFoodOrder;
use App\Services\RestaurantMenu;
use Illuminate\Http\Request;
use Illuminate\Support\Str;
use Illuminate\Validation\Rule;
use Inertia\Inertia;

class CheckoutController extends Controller
{
    // Pass current menu prices to the checkout screen.
    public function create(Request $request, RestaurantMenu $menu)
    {
        $key = (string) Str::uuid();
        $request->session()->put('checkout_key', $key);

        return Inertia::render('checkout', [
            'menu' => $menu->publicData(),
            'deliveryFee' => (int) config('ordering.delivery_fee_yen'),
        ]);
    }

    public function store(Request $request, PlaceFoodOrder $orders, OrderConfirmation $confirmation)
    {
        $details = $request->validate([
            'fulfillment' => ['required', Rule::in(['pickup', 'delivery'])],
            'nickname' => ['nullable', 'string', 'max:40'],
            'customer_name' => ['required', 'string', 'max:120'],
            'email' => ['required', 'email', 'max:254'],
            'phone' => ['required', 'string', 'max:40'],
            'postal_code' => ['required_if:fulfillment,delivery', 'nullable', 'string', 'max:16'],
            'delivery_address' => ['required_if:fulfillment,delivery', 'nullable', 'string', 'max:500'],
            'notes' => ['nullable', 'string', 'max:1000'],
            'language' => ['nullable', Rule::in(['en', 'ja'])],
            'expected_total' => ['required', 'integer', 'min:0'],
            'items' => ['required', 'array', 'min:1', 'max:100'],
            'items.*.id' => ['required', 'string', 'max:255', 'distinct'],
            'items.*.quantity' => ['required', 'integer', 'min:1', 'max:20'],
        ]);

        $key = $request->session()->get('checkout_key');
        if (! $key) {
            return to_route('checkout.create')->withErrors(['items' => 'Please review your checkout and try again.']);
        }

        // The service uses database prices, never the browser's item prices.
        $order = $orders->place($key, $details);
        // Send after saving, so a mail failure cannot undo the order.
        $confirmation->send($order);
        $request->session()->put('confirmed_order_id', $order->id);

        return to_route('checkout.confirmation');
    }

    public function confirmation(Request $request)
    {
        $order = FoodOrder::with('items')->find($request->session()->get('confirmed_order_id'));
        if (! $order) {
            return to_route('cart');
        }

        // Show the receipt without repeating the customer's contact or address details.
        return Inertia::render('order-confirmation', [
            'order' => [
                'id' => $order->id, 'nickname' => $order->displayNickname(), 'fulfillment' => $order->fulfillment, 'status' => $order->status,
                'subtotal' => $order->subtotal, 'delivery_fee' => $order->delivery_fee,
                'total' => $order->total, 'language' => $order->language,
                'items' => $order->items->map->only(['name_en', 'name_ja', 'quantity', 'unit_price', 'line_total']),
            ],
        ]);
    }
}
