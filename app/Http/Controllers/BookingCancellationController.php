<?php

namespace App\Http\Controllers;

use App\Models\Reservation;
use App\Services\BookingConfirmation;
use Illuminate\Support\Facades\DB;
use Inertia\Inertia;

class BookingCancellationController extends Controller
{
    // Opening the email link shows a review page. It never cancels immediately.
    public function show(Reservation $reservation, BookingConfirmation $confirmation)
    {
        return $this->page($reservation, $confirmation);
    }

    public function cancel(Reservation $reservation, BookingConfirmation $confirmation)
    {
        // Use the same daily lock as booking creation so seats are updated together.
        $updated = DB::transaction(function () use ($reservation, $confirmation) {
            DB::table('booking_days')->insertOrIgnore(['date' => $reservation->booking_date]);
            DB::table('booking_days')->where('date', $reservation->booking_date)->lockForUpdate()->first();
            $current = Reservation::findOrFail($reservation->id);

            if ($current->cancelled_at || $confirmation->startsAt($current)->subHours(24)->isPast()) {
                return $current;
            }

            $current->forceFill(['cancelled_at' => now()])->save();

            return $current;
        });

        return redirect()->to(request()->fullUrl(), 303);
    }

    private function page(Reservation $reservation, BookingConfirmation $confirmation)
    {
        return Inertia::render('booking-cancel', [
            'booking' => [
                'date' => $reservation->booking_date,
                'time' => substr($reservation->start_time, 0, 5),
                'party_size' => $reservation->party_size,
                'language' => $reservation->language,
                'cancelled' => (bool) $reservation->cancelled_at,
                'can_cancel' => ! $reservation->cancelled_at && ! $confirmation->startsAt($reservation)->subHours(24)->isPast(),
            ],
            // Keep the signed query string when the guest confirms cancellation.
            'cancelUrl' => request()->fullUrl(),
        ]);
    }
}
