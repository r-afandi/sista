<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('seminar_proposal', function (Blueprint $table) {
            $table->id();
            $table->foreignId('mahasiswa_id')->constrained('mahasiswa')->cascadeOnDelete();
            $table->date('tanggal');
            $table->string('jam_ruang', 100);
            $table->foreignId('ketua_id')->nullable()->constrained('dosen')->nullOnDelete();
            $table->foreignId('sekretaris_id')->nullable()->constrained('dosen')->nullOnDelete();
            $table->foreignId('penguji1_id')->nullable()->constrained('dosen')->nullOnDelete();
            $table->foreignId('penguji2_id')->nullable()->constrained('dosen')->nullOnDelete();
            $table->enum('status', ['MENDATANG', 'BERLANGSUNG', 'SELESAI', 'BATAL'])->default('MENDATANG');
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('seminar_proposal');
    }
};
