<?php

namespace Tests\Feature;

use App\Mail\BookingConfirmed;
use App\Models\Reservation;
use App\Services\BookingAvailability;
use App\Services\BookingConfirmation;
use Carbon\CarbonImmutable;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Mail;
use Tests\TestCase;

class BookingConfirmationTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        // Set a predictable Japan time for the booking and cancellation checks.
        CarbonImmutable::setTestNow(CarbonImmutable::parse('2026-06-01 09:00', 'Asia/Tokyo'));
    }

    protected function tearDown(): void
    {
        CarbonImmutable::setTestNow();
        parent::tearDown();
    }

    public function test_booking_sends_confirmation_and_can_be_cancelled(): void
    {
        Mail::fake();
        $this->post('/booking', [
            'date' => '2026-06-02', 'time' => '11:30', 'party_size' => 6,
            'guest_name' => 'Test Guest', 'email' => 'guest@example.com', 'language' => 'ja',
        ])->assertRedirect('/booking/confirmation');

        $reservation = Reservation::firstOrFail();
        Mail::assertSent(BookingConfirmed::class, fn ($mail) => $mail->hasTo('guest@example.com') && $mail->reservation->language === 'ja');
        $this->get('/booking/confirmation')->assertOk();
        $url = app(BookingConfirmation::class)->cancellationUrl($reservation);
        // Render the real email template as well as checking the mail dispatch.
        $html = (new BookingConfirmed($reservation, $url))->render();
        $this->assertStringContainsString('ご予約が確定しました', $html);
        $this->assertStringContainsString('booking/cancel/', $html);

        // Viewing the link must leave the reservation unchanged.
        $this->get($url)->assertOk();
        $this->assertNull($reservation->fresh()->cancelled_at);
        $this->post($url)->assertStatus(303);
        $this->assertNotNull($reservation->fresh()->cancelled_at);
        $this->get($url)->assertOk();
    }

    public function test_cancellation_closes_24_hours_before_start(): void
    {
        $reservation = Reservation::create([
            'booking_date' => '2026-06-01', 'start_time' => '11:30', 'party_size' => 6,
            'guest_name' => 'Test Guest', 'email' => 'guest@example.com', 'language' => 'en',
        ]);
        $url = app(BookingConfirmation::class)->cancellationUrl($reservation);

        $this->post($url)->assertStatus(303);
        $this->assertNull($reservation->fresh()->cancelled_at);
    }

    public function test_cancelled_seats_are_available_again(): void
    {
        $reservation = Reservation::create([
            'booking_date' => '2026-06-02', 'start_time' => '11:30', 'party_size' => 6,
            'guest_name' => 'Test Guest', 'email' => 'guest@example.com', 'language' => 'en',
        ]);
        foreach ([6, 6, 2] as $size) {
            Reservation::create([
                'booking_date' => '2026-06-02', 'start_time' => '11:30', 'party_size' => $size,
                'guest_name' => 'Test Guest', 'email' => 'guest@example.com', 'language' => 'en',
            ]);
        }
        $availability = app(BookingAvailability::class);
        $this->assertNotContains('11:30', $availability->slots('2026-06-02', 6));
        $this->post(app(BookingConfirmation::class)->cancellationUrl($reservation))->assertStatus(303);
        $this->assertContains('11:30', $availability->slots('2026-06-02', 6));
    }
}
