<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class ProgramStudi extends Model
{
    use HasFactory;

    protected $table = 'program_studi';

    protected $fillable = [
        'kode',
        'nama_prodi',
        'prefix_nim',
        'fakultas',
    ];

    public function users()
    {
        return $this->hasMany(User::class, 'prodi_id');
    }

    public function dosens()
    {
        return $this->hasMany(Dosen::class, 'prodi_id');
    }

    public function mahasiswas()
    {
        return $this->hasMany(Mahasiswa::class, 'prodi_id');
    }
}
