<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration {
    public function up(): void
    {
        // One row per date lets bookings for the same day be processed together.
        Schema::create('booking_days', function (Blueprint $table) {
            $table->date('date')->primary();
        });

        Schema::create('reservations', function (Blueprint $table) {
            $table->id();
            $table->date('booking_date')->index();
            $table->time('start_time');
            $table->unsignedTinyInteger('party_size');
            $table->string('guest_name');
            $table->string('email');
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('reservations');
        Schema::dropIfExists('booking_days');
    }
};
