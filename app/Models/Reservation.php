<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

// A reservation stores the guest's details and their Japan-local booking time.
class Reservation extends Model
{
    protected $fillable = ['booking_date', 'start_time', 'party_size', 'guest_name', 'email', 'language'];

    protected function casts(): array
    {
        return ['cancelled_at' => 'datetime', 'confirmation_email_sent_at' => 'datetime'];
    }
}
