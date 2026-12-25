<?php

namespace Tests\Feature;

use App\Mail\OrderReceived;
use App\Models\FoodOrder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Mail;
use Tests\TestCase;

class OrderConfirmationTest extends TestCase
{
    use RefreshDatabase;

    private function checkout(string $language = 'en'): array
    {
        return [
            'fulfillment' => 'pickup', 'customer_name' => 'Test Guest',
            'email' => 'guest@example.com', 'phone' => '0000000000',
            'language' => $language, 'items' => [['id' => 'fried-chicken', 'quantity' => 2]],
            'expected_total' => 2700,
        ];
    }

    // The receipt is sent once even if the same checkout is submitted twice.
    public function test_order_receipt_uses_the_selected_language_and_saved_items(): void
    {
        Mail::fake();
        $this->get('/checkout')->assertOk();
        $this->post('/checkout', $this->checkout('ja'))->assertRedirect('/checkout/confirmation');
        $this->post('/checkout', $this->checkout('ja'))->assertRedirect('/checkout/confirmation');

        $order = FoodOrder::firstOrFail();
        Mail::assertSent(OrderReceived::class, 1);
        Mail::assertSent(OrderReceived::class, function (OrderReceived $mail) use ($order) {
            $html = $mail->render();

            return $mail->hasTo('guest@example.com') && $mail->order->id === $order->id
                && str_contains($html, 'ご注文を受け付けました')
                && str_contains($html, '¥2,700');
        });
        $this->assertNotNull($order->fresh()->confirmation_email_sent_at);
    }

    // Failed mail can be retried without losing the order.
    public function test_failed_receipt_is_saved_for_retry(): void
    {
        config(['mail.default' => 'unavailable-test-mailer']);
        $this->get('/checkout')->assertOk();
        $this->post('/checkout', $this->checkout())->assertRedirect('/checkout/confirmation');

        $order = FoodOrder::firstOrFail();
        $this->assertNotNull($order->confirmation_email_requested_at);
        $this->assertNull($order->confirmation_email_sent_at);

        config(['mail.default' => 'array']);
        Mail::fake();
        $this->artisan('orders:send-confirmations')->assertSuccessful();
        Mail::assertSent(OrderReceived::class, fn (OrderReceived $mail) => $mail->hasTo('guest@example.com'));
        $this->assertNotNull($order->fresh()->confirmation_email_sent_at);
    }
}