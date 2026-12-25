<?php

namespace App\Http\Controllers;

use App\Models\Dish;
use App\Models\FoodOrder;
use App\Models\Reservation;
use App\Services\RestaurantMenu;
use Illuminate\Http\Request;
use Illuminate\Support\Str;
use Inertia\Inertia;

class AdminDashboardController extends Controller
{
    // Local management page. Only booking summaries are returned here.
    public function index(Request $request, RestaurantMenu $menu)
    {
        $filters = $request->validate(['date' => ['nullable', 'date_format:Y-m-d']]);
        $date = $filters['date'] ?? now('Asia/Tokyo')->toDateString();
        $bookings = Reservation::where('booking_date', $date)
            ->orderBy('start_time')
            ->get(['id', 'booking_date', 'start_time', 'party_size', 'cancelled_at'])
            ->map(fn (Reservation $booking) => [
                'id' => $booking->id,
                'time' => substr($booking->start_time, 0, 5),
                'party_size' => $booking->party_size,
                'cancelled' => (bool) $booking->cancelled_at,
            ]);

        return Inertia::render('admin-dashboard', [
            'date' => $date,
            'bookings' => $bookings,
            'menu' => $menu->publicData(),
            // Show order summaries locally without exposing customer contact details.
            'orders' => FoodOrder::with('items')->latest('id')->limit(50)->get()
                ->map(fn (FoodOrder $order) => [
                    'id' => $order->id, 'nickname' => $order->displayNickname(), 'fulfillment' => $order->fulfillment,
                    'status' => $order->status, 'next_status' => $order->nextStatus(), 'total' => $order->total,
                    // Show order times in Japan time for the restaurant.
                    'ordered_at' => $order->created_at?->copy()->timezone('Asia/Tokyo')->format('Y-m-d H:i'),
                    'subtotal' => $order->subtotal, 'delivery_fee' => $order->delivery_fee,
                    'items' => $order->items->map->only(['name_en', 'quantity', 'unit_price', 'line_total']),
                ]),
        ]);
    }

    // Save a new dish using the same menu rules as the local terminal command.
    public function store(Request $request, RestaurantMenu $menu)
    {
        $request->validate(['en' => ['required', 'string', 'max:160']]);
        $details = $request->all();
        $details['id'] = Str::slug($details['en'] ?? '');
        $details['sort_order'] = (int) Dish::max('sort_order') + 1;
        $menu->save($details);

        return to_route('admin.dashboard');
    }

    // Keep the dish ID stable when its name or price changes.
    public function update(Request $request, Dish $dish, RestaurantMenu $menu)
    {
        $menu->save([
            ...$request->all(),
            'id' => $dish->id,
            'sort_order' => $dish->sort_order,
        ], $dish);

        return to_route('admin.dashboard');
    }

    // Removing a dish also removes it from the public menu.
    public function destroy(Dish $dish)
    {
        $dish->delete();

        return to_route('admin.dashboard');
    }
}
