<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class RevisiSempro extends Model
{
    use HasFactory;

    protected $table = 'revisi_sempro';

    protected $fillable = [
        'seminar_id',
        'mahasiswa_id',
        'dosen_id',
        'peran_penguji',
        'catatan',
        'status',
        'deadline',
    ];

    public function seminar()
    {
        return $this->belongsTo(SeminarProposal::class, 'seminar_id');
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
