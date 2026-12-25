<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration {
    // Older orders can keep their existing order reference.
    public function up(): void
    {
        Schema::table('food_orders', function (Blueprint $table) {
            $table->string('nickname', 40)->nullable();
        });
    }

    public function down(): void
    {
        Schema::table('food_orders', function (Blueprint $table) {
            $table->dropColumn('nickname');
        });
    }
};
