<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('program_studi', function (Blueprint $table) {
            $table->id();
            $table->string('kode', 10)->unique(); // AFI, BSA, IAT, IH, SPI
            $table->string('nama_prodi', 100);
            $table->string('prefix_nim', 10); // e.g. 530302
            $table->string('fakultas', 100)->default('Fakultas Ushuluddin, Adab, dan Humaniora');
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('program_studi');
    }
};
