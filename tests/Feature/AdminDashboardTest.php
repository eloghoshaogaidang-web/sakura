<?php

namespace Tests\Feature;

use App\Models\Dish;
use App\Models\Reservation;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class AdminDashboardTest extends TestCase
{
    use RefreshDatabase;

    public function test_local_dashboard_can_create_edit_and_remove_dishes(): void
    {
        $details = [
            'en' => 'Test Soba', 'ja' => 'テストそば', 'category' => 'mains',
            'price' => 900, 'allergens' => ['wheat'], 'ask_staff' => false,
            'lunch_only' => false, 'sold_out' => false, 'image' => null, 'image_source' => null,
        ];
        $this->post('/admin/dishes', $details)->assertRedirect('/admin');
        $this->assertDatabaseHas('dishes', ['id' => 'test-soba', 'price' => 900]);
        $this->put('/admin/dishes/test-soba', [...$details, 'price' => 950, 'sold_out' => true])
            ->assertRedirect('/admin');
        $this->assertDatabaseHas('dishes', ['id' => 'test-soba', 'price' => 950, 'sold_out' => true]);
        $this->get('/menu')->assertInertia(fn (Assert $page) => $page->has('menu.dishes', 14));
        $this->delete('/admin/dishes/test-soba')->assertRedirect('/admin');
        $this->assertDatabaseMissing('dishes', ['id' => 'test-soba']);
    }

    public function test_dashboard_shows_booking_summary_without_guest_details(): void
    {
        Reservation::create([
            'booking_date' => '2026-12-25', 'start_time' => '12:00', 'party_size' => 4,
            'guest_name' => 'Private Guest', 'email' => 'guest@example.com', 'language' => 'en',
        ]);
        $this->get('/admin?date=2026-12-25')->assertInertia(fn (Assert $page) => $page
            ->component('admin-dashboard')
            ->has('bookings', 1)
            ->where('bookings.0.party_size', 4)
            ->missing('bookings.0.guest_name')
            ->missing('bookings.0.email'));
    }
}
