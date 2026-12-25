<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

// A submitted pickup or delivery order.
class FoodOrder extends Model
{
    // Orders move forward one step as the kitchen prepares them.
    public function nextStatus(): ?string
    {
        return match ($this->status) {
            'pending' => 'preparing',
            'preparing' => 'ready',
            'ready' => 'completed',
            default => null,
        };
    }

    protected $fillable = [
        'checkout_key', 'fulfillment', 'status', 'customer_name', 'nickname', 'email', 'phone',
        'postal_code', 'delivery_address', 'notes', 'subtotal', 'delivery_fee', 'total', 'language',
        'confirmation_email_requested_at', 'confirmation_email_sent_at',
    ];

    // Older orders use their order number when no nickname was saved.
    public function displayNickname(): string
    {
        return $this->nickname ?: 'Guest-'.$this->id;
    }

    public function items(): HasMany
    {
        return $this->hasMany(FoodOrderItem::class);
    }
}
