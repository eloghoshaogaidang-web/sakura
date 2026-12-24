<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration {
    public function up(): void
    {
        // Keep cancelled bookings for the restaurant's records and track email delivery.
        Schema::table('reservations', function (Blueprint $table) {
            $table->timestamp('cancelled_at')->nullable();
            $table->timestamp('confirmation_email_sent_at')->nullable();
            $table->string('language', 2)->default('en');
        });
    }

    public function down(): void
    {
        Schema::table('reservations', function (Blueprint $table) {
            $table->dropColumn(['cancelled_at', 'confirmation_email_sent_at', 'language']);
        });
    }
};
