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
        Schema::create('complaints', function (Blueprint $table) {
            $table->id();
            $table->string('ticket_code', 20)->unique();
            $table->foreignId('user_id')->constrained('users')->cascadeOnDelete();
            $table->string('title');
            $table->text('description');
            $table->string('location_building')->nullable();
            $table->string('location_room')->nullable();
            $table->foreignId('category_id')->nullable()->constrained('categories')->nullOnDelete();
            $table->enum('priority', ['tinggi', 'sedang', 'rendah'])->nullable();
            $table->enum('status', ['baru', 'diverifikasi', 'dalam-proses', 'selesai', 'ditolak'])->default('baru');
            
            // AI fields
            $table->string('ai_category_code')->nullable();
            $table->enum('ai_priority', ['tinggi', 'sedang', 'rendah'])->nullable();
            $table->decimal('ai_confidence', 5, 2)->nullable();
            $table->text('ai_explanation')->nullable();
            $table->json('ai_metadata')->nullable();
            $table->timestamp('analyzed_at')->nullable();
            
            // Assignment
            $table->foreignId('assigned_to')->nullable()->constrained('users')->nullOnDelete();
            $table->timestamp('assigned_at')->nullable();
            $table->timestamp('resolved_at')->nullable();
            $table->text('rejection_reason')->nullable();
            
            $table->timestamps();
            $table->softDeletes();
            
            $table->index('status');
            $table->index('priority');
            $table->index(['user_id', 'status']);
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('complaints');
    }
};
