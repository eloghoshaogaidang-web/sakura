<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration {
    public function up(): void
    {
        Schema::table('food_orders', function (Blueprint $table) {
            // Existing orders are left unmarked so they do not receive surprise emails.
            $table->timestamp('confirmation_email_requested_at')->nullable();
            $table->timestamp('confirmation_email_sent_at')->nullable();
        });
    }

    public function down(): void
    {
        Schema::table('food_orders', function (Blueprint $table) {
            $table->dropColumn(['confirmation_email_requested_at', 'confirmation_email_sent_at']);
        });
    }
};
