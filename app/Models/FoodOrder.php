<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

// A submitted pickup or delivery order.
class FoodOrder extends Model
{
    protected $fillable = [
        'checkout_key', 'fulfillment', 'status', 'customer_name', 'email', 'phone',
        'postal_code', 'delivery_address', 'notes', 'subtotal', 'delivery_fee', 'total', 'language',
    ];

    public function items(): HasMany
    {
        return $this->hasMany(FoodOrderItem::class);
    }
}
