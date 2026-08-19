<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('logbook_bimbingan', function (Blueprint $table) {
            $table->id();
            $table->foreignId('mahasiswa_id')->constrained('mahasiswa')->cascadeOnDelete();
            $table->foreignId('dosen_id')->constrained('dosen')->cascadeOnDelete();
            $table->date('tanggal');
            $table->string('peran', 50)->default('Dosen Pembimbing Utama');
            $table->text('catatan');
            $table->enum('status', ['ACC', 'REVISI', 'KONSULTASI_AWAL'])->default('KONSULTASI_AWAL');
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('logbook_bimbingan');
    }
};
