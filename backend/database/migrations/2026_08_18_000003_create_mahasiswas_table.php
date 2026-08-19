<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('mahasiswa', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->nullable()->constrained('users')->nullOnDelete();
            $table->foreignId('prodi_id')->constrained('program_studi')->cascadeOnDelete();
            $table->string('nim', 25)->unique();
            $table->string('nama_lengkap', 150);
            $table->foreignId('pembimbing_id')->nullable()->constrained('dosen')->nullOnDelete();
            $table->text('judul_skripsi')->nullable();
            $table->integer('step_tahap')->default(1);
            $table->string('status_detail', 100)->nullable();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('mahasiswa');
    }
};
