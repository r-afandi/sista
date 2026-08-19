<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('revisi_munaqosah', function (Blueprint $table) {
            $table->id();
            $table->foreignId('sidang_id')->constrained('sidang_munaqosah')->cascadeOnDelete();
            $table->foreignId('mahasiswa_id')->constrained('mahasiswa')->cascadeOnDelete();
            $table->foreignId('dosen_id')->constrained('dosen')->cascadeOnDelete();
            $table->enum('peran_penguji', ['KETUA', 'SEKRETARIS', 'PENGUJI_1', 'PENGUJI_2']);
            $table->text('catatan')->nullable();
            $table->enum('status', ['PENDING', 'PROSES', 'ACC'])->default('PENDING');
            $table->date('deadline')->nullable();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('revisi_munaqosah');
    }
};
