<?php

namespace App\Mail;

use App\Models\Reservation;
use Illuminate\Bus\Queueable;
use Illuminate\Mail\Mailable;
use Illuminate\Mail\Mailables\Content;
use Illuminate\Mail\Mailables\Envelope;
use Illuminate\Queue\SerializesModels;

// Laravel renders this email using the Blade template below.
class BookingConfirmed extends Mailable
{
    use Queueable, SerializesModels;

    public function __construct(public Reservation $reservation, public string $cancelUrl) {}

    public function envelope(): Envelope
    {
        return new Envelope(subject: $this->reservation->language === 'ja'
            ? 'さくらテーブル ご予約確認'
            : 'Your Sakura Table booking is confirmed');
    }

    public function content(): Content
    {
        return new Content(view: 'emails.booking-confirmed');
    }
}
