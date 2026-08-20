<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Mahasiswa;
use App\Models\RevisiSempro;
use App\Models\SeminarProposal;
use Illuminate\Http\Request;

class SeminarProposalController extends Controller
{
    public function index(Request $request)
    {
        $user = $request->user();
        $query = SeminarProposal::with(['mahasiswa.programStudi', 'ketua', 'sekretaris', 'penguji1', 'penguji2', 'revisis']);

        if (in_array($user->role, ['KAPRODI', 'STAF_PRODI']) && $user->prodi_id) {
            $query->whereHas('mahasiswa', function ($q) use ($user) {
                $q->where('prodi_id', $user->prodi_id);
            });
        } elseif ($request->has('prodi_id') && $request->prodi_id !== 'ALL' && ! empty($request->prodi_id)) {
            $query->whereHas('mahasiswa', function ($q) use ($request) {
                $q->where('prodi_id', $request->prodi_id);
            });
        }

        $perPage = $request->get('per_page', 10);
        $seminars = $query->orderBy('tanggal', 'desc')->paginate($perPage);

        return response()->json([
            'success' => true,
            'data' => $seminars->items(),
            'pagination' => [
                'total' => $seminars->total(),
                'page' => $seminars->currentPage(),
                'per_page' => $seminars->perPage(),
                'total_pages' => $seminars->lastPage(),
            ],
        ]);
    }

    public function store(Request $request)
    {
        $request->validate([
            'mahasiswa_id' => 'required|exists:mahasiswa,id',
            'tanggal' => 'required|date',
            'jam_ruang' => 'required|string',
            'ketua_id' => 'nullable|exists:dosen,id',
            'sekretaris_id' => 'nullable|exists:dosen,id',
            'penguji1_id' => 'required|exists:dosen,id',
            'penguji2_id' => 'required|exists:dosen,id',
        ]);

        $seminar = SeminarProposal::create([
            'mahasiswa_id' => $request->mahasiswa_id,
            'tanggal' => $request->tanggal,
            'jam_ruang' => $request->jam_ruang,
            'ketua_id' => $request->ketua_id ?? null,
            'sekretaris_id' => $request->sekretaris_id ?? null,
            'penguji1_id' => $request->penguji1_id,
            'penguji2_id' => $request->penguji2_id,
            'status' => 'MENDATANG',
        ]);

        // Auto create revisi sempro slots (Penguji 1 & Penguji 2)
        $pengujis = [];
        if ($request->ketua_id) {
            $pengujis[] = ['peran' => 'KETUA', 'dosen_id' => $request->ketua_id];
        }
        if ($request->sekretaris_id) {
            $pengujis[] = ['peran' => 'SEKRETARIS', 'dosen_id' => $request->sekretaris_id];
        }
        $pengujis[] = ['peran' => 'PENGUJI_1', 'dosen_id' => $request->penguji1_id];
        $pengujis[] = ['peran' => 'PENGUJI_2', 'dosen_id' => $request->penguji2_id];

        foreach ($pengujis as $p) {
            RevisiSempro::create([
                'seminar_id' => $seminar->id,
                'mahasiswa_id' => $request->mahasiswa_id,
                'dosen_id' => $p['dosen_id'],
                'peran_penguji' => $p['peran'],
                'catatan' => 'Catatan revisi proposal belum diisi.',
                'status' => 'PENDING',
            ]);
        }

        // Update student step to 4 (Seminar Proposal)
        $mhs = Mahasiswa::find($request->mahasiswa_id);
        if ($mhs) {
            $mhs->update([
                'step_tahap' => max($mhs->step_tahap, 4),
                'status_detail' => 'Penjadwalan Seminar Proposal (Sempro)',
            ]);
        }

        return response()->json([
            'success' => true,
            'message' => 'Jadwal Seminar Proposal dan dewan penguji berhasil dibuat.',
            'data' => $seminar->load(['mahasiswa', 'ketua', 'sekretaris', 'penguji1', 'penguji2', 'revisis']),
        ]);
    }

    public function show($id)
    {
        $seminar = SeminarProposal::with(['mahasiswa.programStudi', 'ketua', 'sekretaris', 'penguji1', 'penguji2', 'revisis.dosen'])
            ->findOrFail($id);

        return response()->json([
            'success' => true,
            'data' => $seminar,
        ]);
    }

    public function updateRevisi(Request $request, $revisiId)
    {
        $revisi = RevisiSempro::findOrFail($revisiId);
        $request->validate([
            'catatan' => 'nullable|string',
            'status' => 'required|in:PENDING,PROSES,ACC',
            'deadline' => 'nullable|date',
        ]);

        $revisi->update([
            'catatan' => $request->catatan,
            'status' => $request->status,
            'deadline' => $request->deadline,
        ]);

        // Check if all 4 revisi for this sempro are ACC
        $allAcc = RevisiSempro::where('seminar_id', $revisi->seminar_id)
            ->where('status', '!=', 'ACC')
            ->count() === 0;

        if ($allAcc) {
            $mhs = Mahasiswa::find($revisi->mahasiswa_id);
            if ($mhs) {
                $mhs->update([
                    'step_tahap' => max($mhs->step_tahap, 5),
                    'status_detail' => 'ACC Skripsi Final (Lanjut Bab 4-5)',
                ]);
            }
        }

        return response()->json([
            'success' => true,
            'message' => 'Catatan revisi proposal berhasil diperbarui.',
            'data' => $revisi->load('dosen'),
        ]);
    }
}
