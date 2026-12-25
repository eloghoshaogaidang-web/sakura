<?php

namespace Tests\Feature;

use App\Models\Dish;
use App\Models\FoodOrder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class CheckoutTest extends TestCase
{
    use RefreshDatabase;

    private function details(string $method = 'pickup'): array
    {
        return [
            'fulfillment' => $method,
            'customer_name' => 'Test Guest', 'email' => 'guest@example.com', 'phone' => '0000000000',
            'postal_code' => '600-0000', 'delivery_address' => 'Test address',
            'notes' => '', 'language' => 'en',
            'items' => [['id' => 'fried-chicken', 'quantity' => 2]],
            'expected_total' => $method === 'delivery' ? 2950 : 2700,
        ];
    }

    public function test_pickup_is_saved_once_and_does_not_store_an_address(): void
    {
        $this->get('/checkout')->assertOk();
        $this->post('/checkout', $this->details())->assertRedirect('/checkout/confirmation');
        $this->post('/checkout', $this->details())->assertRedirect('/checkout/confirmation');
        $this->assertDatabaseCount('food_orders', 1);
        $this->assertDatabaseHas('food_orders', ['fulfillment' => 'pickup', 'total' => 2700, 'delivery_address' => null]);
        $this->assertDatabaseHas('food_order_items', ['dish_id' => 'fried-chicken', 'quantity' => 2, 'unit_price' => 1350]);
        $this->get('/checkout/confirmation')->assertInertia(fn (Assert $page) => $page
            ->component('order-confirmation')->where('order.total', 2700)
            ->missing('order.email')->missing('order.delivery_address'));
    }

    public function test_delivery_requires_an_address_and_includes_the_configured_fee(): void
    {
        config(['ordering.delivery_fee_yen' => 250]);
        $this->get('/checkout')->assertOk();
        $this->post('/checkout', [...$this->details('delivery'), 'delivery_address' => ''])
            ->assertSessionHasErrors('delivery_address');
        $this->post('/checkout', $this->details('delivery'))->assertRedirect('/checkout/confirmation');
        $this->assertDatabaseHas('food_orders', ['fulfillment' => 'delivery', 'delivery_fee' => 250, 'total' => 2950]);
    }

    public function test_unavailable_dishes_and_changed_prices_are_rejected(): void
    {
        $this->get('/checkout')->assertOk();
        Dish::findOrFail('fried-chicken')->update(['sold_out' => true]);
        $this->post('/checkout', $this->details())->assertSessionHasErrors('items');
        Dish::findOrFail('fried-chicken')->update(['sold_out' => false, 'price' => 1400]);
        $this->post('/checkout', $this->details())->assertSessionHasErrors('items');
        $this->assertSame(0, FoodOrder::count());
    }

    // The order list uses the prices captured when the guest checked out.
    public function test_dashboard_shows_itemized_order_details(): void
    {
        $this->get('/checkout')->assertOk();
        $this->post('/checkout', $this->details())->assertRedirect('/checkout/confirmation');
        $this->get('/admin')->assertInertia(fn (Assert $page) => $page
            ->has('orders', 1)
            ->where('orders.0.fulfillment', 'pickup')
            ->where('orders.0.subtotal', 2700)
            ->where('orders.0.items.0.quantity', 2)
            ->where('orders.0.items.0.unit_price', 1350)
            ->where('orders.0.items.0.line_total', 2700));
    }

    // A kitchen order advances one stage at a time and stays completed.
    public function test_order_status_moves_through_kitchen_stages(): void
    {
        $this->get('/checkout')->assertOk();
        $this->post('/checkout', $this->details())->assertRedirect('/checkout/confirmation');
        $order = FoodOrder::firstOrFail();
        $url = '/admin/orders/'.$order->id.'/status';

        $this->patch($url, ['status' => 'ready'])->assertSessionHasErrors('status');
        $this->assertSame('pending', $order->fresh()->status);

        foreach (['preparing', 'ready', 'completed'] as $status) {
            $this->patch($url, ['status' => $status])->assertRedirect('/admin');
            $this->assertSame($status, $order->fresh()->status);
        }

        $this->patch($url, ['status' => 'preparing'])->assertSessionHasErrors('status');
        $this->assertNull($order->fresh()->nextStatus());
        $this->get('/checkout/confirmation')->assertInertia(fn (Assert $page) => $page
            ->where('order.status', 'completed'));
    }

    // Guests can choose a nickname or let the app generate one.
    public function test_guest_nicknames_are_saved_and_displayed(): void
    {
        $this->get('/checkout')->assertOk();
        $this->post('/checkout', [...$this->details(), 'nickname' => 'YuzuFan'])->assertRedirect('/checkout/confirmation');
        $this->get('/checkout/confirmation')->assertInertia(fn (Assert $page) => $page
            ->where('order.nickname', 'YuzuFan'));
        $this->get('/admin')->assertInertia(fn (Assert $page) => $page
            ->where('orders.0.nickname', 'YuzuFan'));

        $this->get('/checkout')->assertOk();
        $this->post('/checkout', $this->details())->assertRedirect('/checkout/confirmation');
        $this->assertMatchesRegularExpression('/^(Sakura|Maple|Yuzu|Ume)-[0-9]{4}$/', FoodOrder::latest('id')->firstOrFail()->nickname);
    }

    // Japan's midnight is 15:00 UTC on the previous day.
    public function test_order_filters_use_japan_dates_status_and_type(): void
    {
        config(['ordering.delivery_fee_yen' => 250]);
        $this->get('/checkout')->assertOk();
        $this->post('/checkout', $this->details('delivery'))->assertRedirect('/checkout/confirmation');
        $first = FoodOrder::latest('id')->firstOrFail();
        $first->forceFill(['created_at' => '2026-12-24 15:00:00', 'status' => 'ready'])->save();

        $this->get('/checkout')->assertOk();
        $this->post('/checkout', $this->details())->assertRedirect('/checkout/confirmation');
        $second = FoodOrder::latest('id')->firstOrFail();
        $second->forceFill(['created_at' => '2026-12-24 14:59:59', 'status' => 'ready'])->save();

        $this->get('/checkout')->assertOk();
        $this->post('/checkout', $this->details('delivery'))->assertRedirect('/checkout/confirmation');
        $third = FoodOrder::latest('id')->firstOrFail();
        $third->forceFill(['created_at' => '2026-12-25 15:00:00', 'status' => 'ready'])->save();

        $this->get('/admin?tab=orders&order_date=2026-12-25&order_status=ready&order_type=delivery')
            ->assertInertia(fn (Assert $page) => $page
                ->where('activeTab', 'orders')
                ->where('orderFilters.order_date', '2026-12-25')
                ->has('orders', 1)
                ->where('orders.0.id', $first->id));

        $this->get('/admin?tab=orders&order_status=unknown')
            ->assertSessionHasErrors('order_status');
    }

    // Updating a kitchen stage returns to the same filtered order list.
    public function test_status_update_keeps_order_filters(): void
    {
        $this->get('/checkout')->assertOk();
        $this->post('/checkout', $this->details())->assertRedirect('/checkout/confirmation');
        $order = FoodOrder::firstOrFail();
        $query = 'tab=orders&order_status=pending&order_type=pickup';

        $this->patch('/admin/orders/'.$order->id.'/status?'.$query, ['status' => 'preparing'])
            ->assertRedirect('/admin?'.$query);
        $this->assertSame('preparing', $order->fresh()->status);
    }
}
