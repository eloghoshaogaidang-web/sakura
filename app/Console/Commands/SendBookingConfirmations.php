<?php

namespace App\Console\Commands;

use App\Models\Reservation;
use App\Services\BookingConfirmation;
use Illuminate\Console\Command;

class SendBookingConfirmations extends Command
{
    protected $signature = 'bookings:send-confirmations';
    protected $description = 'Retry unsent confirmation emails for upcoming bookings';

    public function handle(BookingConfirmation $confirmation): int
    {
        // Retry saved bookings if the mail service was temporarily unavailable.
        $sent = 0;
        Reservation::whereNull('confirmation_email_sent_at')
            ->whereNull('cancelled_at')
            ->where('booking_date', '>=', now('Asia/Tokyo')->toDateString())
            ->each(function (Reservation $reservation) use ($confirmation, &$sent) {
                if ($confirmation->startsAt($reservation)->isFuture() && $confirmation->send($reservation)) {
                    $sent++;
                }
            });

        $this->info("Confirmation emails processed successfully: $sent");

        return self::SUCCESS;
    }
}
