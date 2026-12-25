<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

// Each row records the dish name and price at the time of ordering.
class FoodOrderItem extends Model
{
    public $timestamps = false;

    protected $fillable = ['dish_id', 'name_en', 'name_ja', 'quantity', 'unit_price', 'line_total'];
}
