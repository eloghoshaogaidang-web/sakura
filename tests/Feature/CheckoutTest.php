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
}
