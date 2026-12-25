<?php

namespace App\Services;

use App\Models\Dish;
use App\Models\FoodOrder;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

// Calculate the order from the database, then save the order and its items together.
class PlaceFoodOrder
{
    public function place(string $checkoutKey, array $details): FoodOrder
    {
        return DB::transaction(function () use ($checkoutKey, $details) {
            // A repeated submission of the same checkout returns the original order.
            if ($existing = FoodOrder::where('checkout_key', $checkoutKey)->first()) {
                return $existing;
            }

            $ids = array_column($details['items'], 'id');
            $dishes = Dish::whereIn('id', $ids)->lockForUpdate()->get()->keyBy('id');
            $lines = [];
            $subtotal = 0;

            foreach ($details['items'] as $item) {
                $dish = $dishes->get($item['id']);
                if (! $dish || $dish->sold_out) {
                    throw ValidationException::withMessages(['items' => 'A dish is no longer available. Please update your cart.']);
                }

                $quantity = (int) $item['quantity'];
                $lineTotal = $dish->price * $quantity;
                $subtotal += $lineTotal;
                $lines[] = [
                    'dish_id' => $dish->id, 'name_en' => $dish->en, 'name_ja' => $dish->ja,
                    'quantity' => $quantity, 'unit_price' => $dish->price, 'line_total' => $lineTotal,
                ];
            }

            $fee = $details['fulfillment'] === 'delivery' ? (int) config('ordering.delivery_fee_yen') : 0;
            $total = $subtotal + $fee;

            // Ask the guest to review the cart if the price changed while checkout was open.
            if ($total !== (int) $details['expected_total']) {
                throw ValidationException::withMessages(['items' => 'The total has changed. Please return to the cart and review the prices.']);
            }

            // A guest may choose a display name or receive a friendly generated one.
            $nickname = trim($details['nickname'] ?? '');
            if ($nickname === '') {
                $flowers = ['Sakura', 'Maple', 'Yuzu', 'Ume'];
                $nickname = $flowers[array_rand($flowers)].'-'.random_int(1000, 9999);
            }

            $order = FoodOrder::firstOrCreate(['checkout_key' => $checkoutKey], [
                'fulfillment' => $details['fulfillment'], 'status' => 'pending',
                'nickname' => $nickname, 'customer_name' => $details['customer_name'], 'email' => $details['email'],
                'phone' => $details['phone'], 'notes' => $details['notes'] ?? null,
                'postal_code' => $details['fulfillment'] === 'delivery' ? $details['postal_code'] : null,
                'delivery_address' => $details['fulfillment'] === 'delivery' ? $details['delivery_address'] : null,
                'subtotal' => $subtotal, 'delivery_fee' => $fee, 'total' => $total,
                'language' => $details['language'] ?? 'en',
                // Mark new orders for a receipt after the transaction commits.
                'confirmation_email_requested_at' => now(),
            ]);

            if ($order->wasRecentlyCreated) {
                $order->items()->createMany($lines);
            }

            return $order;
        }, 3);
    }
}
