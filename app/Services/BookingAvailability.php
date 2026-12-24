<?php

namespace App\Services;

use App\Models\Reservation;
use Carbon\CarbonImmutable;

// Keep the restaurant's booking rules in one place for the form and the server.
class BookingAvailability
{
    private const CAPACITY = 20;

    public function dates(): array
    {
        $today = CarbonImmutable::now('Asia/Tokyo')->startOfDay();
        $dates = [];

        for ($day = 0; $day <= 30; $day++) {
            $date = $today->addDays($day);
            if ($date->isWednesday() || ($date->month === 12 && $date->day === 31)
                || ($date->month === 1 && $date->day <= 3)) {
                continue;
            }
            $dates[] = $date->toDateString();
        }

        return $dates;
    }

    public function slots(string $date, int $partySize): array
    {
        if (! in_array($date, $this->dates(), true) || $partySize < 1 || $partySize > 6) {
            return [];
        }

        $now = CarbonImmutable::now('Asia/Tokyo');
        $reservations = Reservation::where('booking_date', $date)->whereNull('cancelled_at')->get(['start_time', 'party_size']);
        $slots = [];

        // Every booking occupies 90 minutes. Check each half-hour interval
        // so overlapping reservations cannot exceed the room's capacity.
        foreach ([['11:30', '13:00'], ['17:30', '20:00']] as [$first, $last]) {
            $start = CarbonImmutable::parse("$date $first", 'Asia/Tokyo');
            $end = CarbonImmutable::parse("$date $last", 'Asia/Tokyo');

            for ($slot = $start; $slot->lte($end); $slot = $slot->addMinutes(30)) {
                if ($slot->lt($now->addHours(2))) {
                    continue;
                }

                $fits = true;
                for ($offset = 0; $offset < 90; $offset += 30) {
                    $interval = $slot->addMinutes($offset);
                    $occupied = 0;
                    foreach ($reservations as $reservation) {
                        $existing = CarbonImmutable::parse("$date {$reservation->start_time}", 'Asia/Tokyo');
                        if ($existing->lte($interval) && $existing->addMinutes(90)->gt($interval)) {
                            $occupied += $reservation->party_size;
                        }
                    }
                    if ($occupied + $partySize > self::CAPACITY) {
                        $fits = false;
                        break;
                    }
                }
                if ($fits) {
                    $slots[] = $slot->format('H:i');
                }
            }
        }

        return $slots;
    }
}
