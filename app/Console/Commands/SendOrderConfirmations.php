<?php

namespace App\Console\Commands;

use App\Models\FoodOrder;
use App\Services\OrderConfirmation;
use Illuminate\Console\Command;

class SendOrderConfirmations extends Command
{
    protected $signature = 'orders:send-confirmations';
    protected $description = 'Retry order receipts that have not been sent';

    public function handle(OrderConfirmation $confirmation): int
    {
        $sent = 0;
        // Only new orders marked for a receipt are included in retries.
        FoodOrder::whereNotNull('confirmation_email_requested_at')
            ->whereNull('confirmation_email_sent_at')
            ->each(function (FoodOrder $order) use ($confirmation, &$sent) {
                if ($confirmation->send($order)) {
                    $sent++;
                }
            });

        $this->info("Order confirmation emails processed successfully: $sent");

        return self::SUCCESS;
    }
}
