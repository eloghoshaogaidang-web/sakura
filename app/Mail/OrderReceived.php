<?php

namespace App\Mail;

use App\Models\FoodOrder;
use Illuminate\Bus\Queueable;
use Illuminate\Mail\Mailable;
use Illuminate\Mail\Mailables\Content;
use Illuminate\Mail\Mailables\Envelope;
use Illuminate\Queue\SerializesModels;

// This message uses the saved order items and prices.
class OrderReceived extends Mailable
{
    use Queueable, SerializesModels;

    public function __construct(public FoodOrder $order) {}

    public function envelope(): Envelope
    {
        return new Envelope(subject: $this->order->language === 'ja'
            ? 'さくらテーブル ご注文受付 #'.$this->order->id
            : 'Sakura Table order received #'.$this->order->id);
    }

    public function content(): Content
    {
        return new Content(view: 'emails.order-received');
    }
}
