<?php

namespace Tests\Feature;

use App\Models\Dish;
use App\Services\RestaurantMenu;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class RestaurantMenuTest extends TestCase
{
    use RefreshDatabase;

    public function test_original_menu_is_preserved_in_the_database(): void
    {
        $this->assertDatabaseHas('dishes', ['id' => 'fried-chicken', 'price' => 1350]);
        $this->get('/menu')->assertInertia(fn (Assert $page) => $page
            ->component('menu')
            ->has('menu.dishes', 13));
    }

    public function test_saved_dishes_and_availability_appear_on_the_menu(): void
    {
        // Exercise the same menu service used by the local management command.
        $menu = app(RestaurantMenu::class);
        $details = [
            'id' => 'test-soba', 'category' => 'mains', 'en' => 'Soba set',
            'ja' => 'そば定食', 'price' => 950, 'allergens' => ['wheat'],
            'ask_staff' => false, 'lunch_only' => false, 'sold_out' => false,
            'image' => null, 'image_source' => null, 'sort_order' => 99,
        ];
        $dish = $menu->save($details);
        $this->assertInstanceOf(Dish::class, $dish);

        $menu->save([...$details, 'sold_out' => true, 'price' => 1000], $dish);
        $this->get('/menu')->assertInertia(fn (Assert $page) => $page
            ->component('menu')
            ->where('menu.dishes.13.id', 'test-soba')
            ->where('menu.dishes.13.price', 1000)
            ->where('menu.dishes.13.sold_out', true));
    }
}
