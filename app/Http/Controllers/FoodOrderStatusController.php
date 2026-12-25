<?php

namespace App\Http\Controllers;

use App\Models\FoodOrder;
use Illuminate\Http\Request;
use Illuminate\Validation\ValidationException;

class FoodOrderStatusController extends Controller
{
    // Move an order forward one stage and return to the local dashboard.
    public function __invoke(Request $request, FoodOrder $order)
    {
        $details = $request->validate(['status' => ['required', 'string', 'max:20']]);
        $next = $order->nextStatus();

        if ($next === null || $details['status'] !== $next) {
            throw ValidationException::withMessages(['status' => 'This order has already moved on. Please refresh the list.']);
        }

        // If another update happened first, leave the newer stage in place.
        $changed = FoodOrder::whereKey($order->id)->where('status', $order->status)->update(['status' => $next]);
        if (! $changed) {
            throw ValidationException::withMessages(['status' => 'This order has already moved on. Please refresh the list.']);
        }

        // Keep the selected order filters when returning to the list.
        return to_route('admin.dashboard', $request->query('tab') === 'orders'
            ? $request->only(['tab', 'order_date', 'order_status', 'order_type'])
            : []);
    }
}
