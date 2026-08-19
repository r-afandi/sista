<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class SidangMunaqosah extends Model
{
    use HasFactory;

    protected $table = 'sidang_munaqosah';

    protected $fillable = [
        'mahasiswa_id',
        'tanggal',
        'jam_ruang',
        'ketua_id',
        'sekretaris_id',
        'penguji1_id',
        'penguji2_id',
        'status',
        'nilai_angka',
        'nilai_huruf',
    ];

    public function mahasiswa()
    {
        return $this->belongsTo(Mahasiswa::class, 'mahasiswa_id');
    }

    public function ketua()
    {
        return $this->belongsTo(Dosen::class, 'ketua_id');
    }

    public function sekretaris()
    {
        return $this->belongsTo(Dosen::class, 'sekretaris_id');
    }

    public function penguji1()
    {
        return $this->belongsTo(Dosen::class, 'penguji1_id');
    }

    public function penguji2()
    {
        return $this->belongsTo(Dosen::class, 'penguji2_id');
    }

    public function revisis()
    {
        return $this->hasMany(RevisiMunaqosah::class, 'sidang_id');
    }
}
