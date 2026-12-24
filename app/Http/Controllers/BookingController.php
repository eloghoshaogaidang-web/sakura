<?php

namespace App\Http\Controllers;

use App\Models\Reservation;
use App\Services\BookingAvailability;
use App\Services\BookingConfirmation;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;

class BookingController extends Controller
{
    // Show the public booking form. No account is required.
    public function create(BookingAvailability $availability)
    {
        return Inertia::render('book', ['dates' => $availability->dates()]);
    }

    // The form asks Laravel which times still fit the selected party.
    public function slots(Request $request, BookingAvailability $availability)
    {
        $data = $request->validate([
            'date' => ['required', 'date_format:Y-m-d'],
            'party_size' => ['required', 'integer', 'min:1', 'max:6'],
        ]);

        return response()->json(['slots' => $availability->slots($data['date'], (int) $data['party_size'])]);
    }

    public function store(Request $request, BookingAvailability $availability, BookingConfirmation $confirmation)
    {
        $data = $request->validate([
            'date' => ['required', 'date_format:Y-m-d'],
            'time' => ['required', 'date_format:H:i'],
            'party_size' => ['required', 'integer', 'min:1', 'max:6'],
            'guest_name' => ['required', 'string', 'max:120'],
            'email' => ['required', 'email', 'max:254'],
            'language' => ['sometimes', 'in:en,ja'],
        ]);

        // Recheck availability inside a transaction when saving. Another guest
        // may have chosen the same time since the form was opened.
        $reservation = DB::transaction(function () use ($data, $availability) {
            DB::table('booking_days')->insertOrIgnore(['date' => $data['date']]);
            DB::table('booking_days')->where('date', $data['date'])->lockForUpdate()->first();

            if (! in_array($data['time'], $availability->slots($data['date'], (int) $data['party_size']), true)) {
                throw ValidationException::withMessages(['time' => 'This time is no longer available. Please choose another time.']);
            }

            return Reservation::create([
                'booking_date' => $data['date'],
                'start_time' => $data['time'],
                'party_size' => $data['party_size'],
                'guest_name' => $data['guest_name'],
                'email' => $data['email'],
                'language' => $data['language'] ?? 'en',
            ]);
        });

        // Send only after the reservation has been saved. A mail failure leaves
        // the booking intact and can be retried with the console command.
        $sent = $confirmation->send($reservation);
        $request->session()->put('booking_confirmation', [
            'date' => $reservation->booking_date,
            'time' => substr($reservation->start_time, 0, 5),
            'party_size' => $reservation->party_size,
            'language' => $reservation->language,
            'email_sent' => $sent,
            'cancel_url' => $confirmation->cancellationUrl($reservation),
        ]);
        return to_route('booking.confirmation');
    }

    public function confirmation(Request $request)
    {
        $booking = $request->session()->get('booking_confirmation');
        if (! $booking) {
            return to_route('booking.create');
        }

        return Inertia::render('booking-confirmation', ['booking' => $booking]);
    }
}
