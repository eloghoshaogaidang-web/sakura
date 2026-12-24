<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration {
    public function up(): void
    {
        // Move the original menu into the database without losing its translations.
        Schema::create('dishes', function (Blueprint $table) {
            $table->string('id')->primary();
            $table->string('category');
            $table->string('en');
            $table->string('ja');
            $table->unsignedInteger('price');
            $table->json('allergens');
            $table->boolean('ask_staff')->default(false);
            $table->boolean('lunch_only')->default(false);
            $table->boolean('sold_out')->default(false);
            $table->string('image')->nullable();
            $table->string('image_source')->nullable();
            $table->unsignedInteger('sort_order')->default(0);
            $table->timestamps();
        });

        foreach (config('sakura_menu.dishes', []) as $position => $dish) {
            DB::table('dishes')->insert([
                'id' => $dish['id'],
                'category' => $dish['category'],
                'en' => $dish['en'],
                'ja' => $dish['ja'],
                'price' => $dish['price'],
                'allergens' => json_encode($dish['allergens'], JSON_UNESCAPED_UNICODE),
                'ask_staff' => $dish['ask_staff'] ?? false,
                'lunch_only' => $dish['lunch_only'] ?? false,
                'image' => $dish['image'] ?? null,
                'image_source' => $dish['image_source'] ?? null,
                'sort_order' => $position,
                'created_at' => now(),
                'updated_at' => now(),
            ]);
        }
    }

    public function down(): void
    {
        Schema::dropIfExists('dishes');
    }
};
