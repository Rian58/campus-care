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
        Schema::table('users', function (Blueprint $table) {
            $table->enum('role', ['developer', 'admin', 'mahasiswa', 'technician'])
                  ->default('mahasiswa')
                  ->after('email');
            $table->boolean('is_active')->default(true)->after('role');
            $table->string('nim')->nullable()->after('is_active');
            $table->string('prodi')->nullable()->after('nim');
            $table->integer('angkatan')->nullable()->after('prodi');
            $table->string('phone')->nullable()->after('angkatan');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('users', function (Blueprint $table) {
            $table->dropColumn(['role', 'is_active', 'nim', 'prodi', 'angkatan', 'phone']);
        });
    }
};
