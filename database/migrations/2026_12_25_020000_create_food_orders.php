<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration {
    public function up(): void
    {
        // Save orders separately from the menu so later price changes do not alter receipts.
        Schema::create('food_orders', function (Blueprint $table) {
            $table->id();
            $table->uuid('checkout_key')->unique();
            $table->string('fulfillment', 16);
            $table->string('status', 20)->default('pending');
            $table->string('customer_name', 120);
            $table->string('email', 254);
            $table->string('phone', 40);
            $table->string('postal_code', 16)->nullable();
            $table->string('delivery_address', 500)->nullable();
            $table->text('notes')->nullable();
            $table->unsignedInteger('subtotal');
            $table->unsignedInteger('delivery_fee');
            $table->unsignedInteger('total');
            $table->string('language', 2)->default('en');
            $table->timestamps();
        });

        Schema::create('food_order_items', function (Blueprint $table) {
            $table->id();
            $table->foreignId('food_order_id')->constrained('food_orders')->cascadeOnDelete();
            // Keep a snapshot even if a dish is removed from the menu later.
            $table->string('dish_id');
            $table->string('name_en');
            $table->string('name_ja');
            $table->unsignedTinyInteger('quantity');
            $table->unsignedInteger('unit_price');
            $table->unsignedInteger('line_total');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('food_order_items');
        Schema::dropIfExists('food_orders');
    }
};
