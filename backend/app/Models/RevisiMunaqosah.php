<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class RevisiMunaqosah extends Model
{
    use HasFactory;

    protected $table = 'revisi_munaqosah';

    protected $fillable = [
        'sidang_id',
        'mahasiswa_id',
        'dosen_id',
        'peran_penguji',
        'catatan',
        'status',
        'deadline',
    ];

    public function sidang()
    {
        return $this->belongsTo(SidangMunaqosah::class, 'sidang_id');
    }

    public function mahasiswa()
    {
        return $this->belongsTo(Mahasiswa::class, 'mahasiswa_id');
    }

    public function dosen()
    {
        return $this->belongsTo(Dosen::class, 'dosen_id');
    }
}
