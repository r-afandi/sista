<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Mahasiswa extends Model
{
    use HasFactory;

    protected $table = 'mahasiswa';

    protected $fillable = [
        'user_id',
        'prodi_id',
        'nim',
        'nama_lengkap',
        'pembimbing_id',
        'judul_skripsi',
        'step_tahap',
        'status_detail',
    ];

    public function user()
    {
        return $this->belongsTo(User::class, 'user_id');
    }

    public function programStudi()
    {
        return $this->belongsTo(ProgramStudi::class, 'prodi_id');
    }

    public function pembimbing()
    {
        return $this->belongsTo(Dosen::class, 'pembimbing_id');
    }

    public function logbooks()
    {
        return $this->hasMany(LogbookBimbingan::class, 'mahasiswa_id');
    }

    public function seminarProposals()
    {
        return $this->hasMany(SeminarProposal::class, 'mahasiswa_id');
    }

    public function sidangMunaqosahs()
    {
        return $this->hasMany(SidangMunaqosah::class, 'mahasiswa_id');
    }
}
