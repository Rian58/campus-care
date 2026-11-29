<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::table('complaints', function (Blueprint $table) {
            $table->index('created_at', 'complaints_created_at_idx');
            $table->index(['status', 'created_at'], 'complaints_status_created_at_idx');
            $table->index('category_id', 'complaints_category_id_idx');
            $table->index('assigned_to', 'complaints_assigned_to_idx');
            $table->index('ai_category_code', 'complaints_ai_category_code_idx');
        });

        Schema::table('users', function (Blueprint $table) {
            $table->index(['role', 'is_active'], 'users_role_is_active_idx');
        });

        Schema::table('notifications', function (Blueprint $table) {
            $table->index(['notifiable_type', 'notifiable_id', 'read_at', 'created_at'], 'notifications_unread_lookup_idx');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('complaints', function (Blueprint $table) {
            $table->dropIndex('complaints_created_at_idx');
            $table->dropIndex('complaints_status_created_at_idx');
            $table->dropIndex('complaints_category_id_idx');
            $table->dropIndex('complaints_assigned_to_idx');
            $table->dropIndex('complaints_ai_category_code_idx');
        });

        Schema::table('users', function (Blueprint $table) {
            $table->dropIndex('users_role_is_active_idx');
        });

        Schema::table('notifications', function (Blueprint $table) {
            $table->dropIndex('notifications_unread_lookup_idx');
        });
    }
};
