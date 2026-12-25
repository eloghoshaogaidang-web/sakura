<?php

namespace App\Services;

use App\Mail\OrderReceived;
use App\Models\FoodOrder;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Mail;
use Throwable;

class OrderConfirmation
{
    public function send(FoodOrder $order): bool
    {
        // Repeated checkout submissions should not send a second receipt.
        if (! $order->confirmation_email_requested_at || $order->confirmation_email_sent_at) {
            return false;
        }

        try {
            Mail::to($order->email)->send(new OrderReceived($order->loadMissing('items')));
            $order->forceFill(['confirmation_email_sent_at' => now()])->save();

            return true;
        } catch (Throwable $exception) {
            // The order stays saved. Do not include customer details in the log.
            Log::warning('Order confirmation email could not be sent.', ['order_id' => $order->id]);

            return false;
        }
    }
}
