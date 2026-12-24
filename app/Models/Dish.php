<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

// One dish appears in the public menu in English and Japanese.
class Dish extends Model
{
    public $incrementing = false;
    protected $keyType = 'string';

    protected $fillable = [
        'id', 'category', 'en', 'ja', 'price', 'allergens', 'ask_staff',
        'lunch_only', 'sold_out', 'image', 'image_source', 'sort_order',
    ];

    protected function casts(): array
    {
        return [
            'allergens' => 'array',
            'price' => 'integer',
            'ask_staff' => 'boolean',
            'lunch_only' => 'boolean',
            'sold_out' => 'boolean',
        ];
    }
}
