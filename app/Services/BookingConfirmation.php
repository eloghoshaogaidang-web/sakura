<?php

namespace App\Services;

use App\Mail\BookingConfirmed;
use App\Models\Reservation;
use Carbon\CarbonImmutable;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Mail;
use Illuminate\Support\Facades\URL;
use Throwable;

// Shared confirmation and cancellation rules used by the website and email.
class BookingConfirmation
{
    public function startsAt(Reservation $reservation): CarbonImmutable
    {
        return CarbonImmutable::parse(
            $reservation->booking_date.' '.$reservation->start_time,
            'Asia/Tokyo'
        );
    }

    public function cancellationUrl(Reservation $reservation): string
    {
        // The link expires when the booking starts. The page also checks the
        // restaurant's 24-hour cancellation deadline before accepting changes.
        return URL::temporarySignedRoute('booking.cancel.show', $this->startsAt($reservation), [
            'reservation' => $reservation->id,
        ]);
    }

    public function send(Reservation $reservation): bool
    {
        try {
            Mail::to($reservation->email)->send(new BookingConfirmed(
                $reservation,
                $this->cancellationUrl($reservation)
            ));
            $reservation->forceFill(['confirmation_email_sent_at' => now()])->save();

            return true;
        } catch (Throwable $exception) {
            // A mail failure must never undo a saved reservation.
            // Log only the booking ID here, without the guest's personal details.
            Log::warning('Booking confirmation email could not be sent.', ['reservation_id' => $reservation->id]);

            return false;
        }
    }
}
