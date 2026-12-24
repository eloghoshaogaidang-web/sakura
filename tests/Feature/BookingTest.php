<?php

namespace Tests\Feature;

use App\Models\Reservation;
use Carbon\CarbonImmutable;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class BookingTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        // Monday in Japan, so the dates and times are predictable in tests.
        CarbonImmutable::setTestNow(CarbonImmutable::parse('2026-06-01 09:00', 'Asia/Tokyo'));
    }

    protected function tearDown(): void
    {
        CarbonImmutable::setTestNow();
        parent::tearDown();
    }

    public function test_guests_can_book_and_see_a_confirmation(): void
    {
        $this->get('/booking')->assertOk();
        $response = $this->post('/booking', [
            'date' => '2026-06-01', 'time' => '11:30', 'party_size' => 2,
            'guest_name' => 'Test Guest', 'email' => 'guest@example.com',
        ]);
        $response->assertRedirect('/booking/confirmation');
        $this->assertDatabaseCount('reservations', 1);
        $this->get('/booking/confirmation')->assertOk();
    }

    public function test_closed_days_and_overlapping_full_slots_are_unavailable(): void
    {
        $this->getJson('/booking/slots?date=2026-06-03&party_size=2')
            ->assertOk()->assertExactJson(['slots' => []]);

        Reservation::create([
            'booking_date' => '2026-06-01', 'start_time' => '11:30',
            'party_size' => 6, 'guest_name' => 'Test Guest', 'email' => 'guest@example.com',
        ]);
        Reservation::create([
            'booking_date' => '2026-06-01', 'start_time' => '12:00',
            'party_size' => 6, 'guest_name' => 'Test Guest', 'email' => 'guest@example.com',
        ]);
        Reservation::create([
            'booking_date' => '2026-06-01', 'start_time' => '12:00',
            'party_size' => 6, 'guest_name' => 'Test Guest', 'email' => 'guest@example.com',
        ]);

        $slots = $this->getJson('/booking/slots?date=2026-06-01&party_size=3')->assertOk()->json('slots');
        $this->assertNotContains('12:30', $slots);
        $this->assertContains('13:00', $slots);

        $this->post('/booking', [
            'date' => '2026-06-01', 'time' => '12:30', 'party_size' => 3,
            'guest_name' => 'Test Guest', 'email' => 'guest@example.com',
        ])->assertSessionHasErrors('time');
        $this->assertDatabaseCount('reservations', 3);
    }

    public function test_invalid_guest_details_are_rejected(): void
    {
        $this->post('/booking', [
            'date' => '2026-06-01', 'time' => '11:30', 'party_size' => 7,
            'guest_name' => '', 'email' => 'invalid',
        ])->assertSessionHasErrors(['party_size', 'guest_name', 'email']);
        $this->assertDatabaseCount('reservations', 0);
    }
}
