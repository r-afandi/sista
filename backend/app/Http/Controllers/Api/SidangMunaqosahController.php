<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Mahasiswa;
use App\Models\RevisiMunaqosah;
use App\Models\SidangMunaqosah;
use Illuminate\Http\Request;

class SidangMunaqosahController extends Controller
{
    public function index(Request $request)
    {
        $user = $request->user();
        $query = SidangMunaqosah::with(['mahasiswa.programStudi', 'ketua', 'sekretaris', 'penguji1', 'penguji2', 'revisis']);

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
        $sidangs = $query->orderBy('tanggal', 'desc')->paginate($perPage);

        return response()->json([
            'success' => true,
            'data' => $sidangs->items(),
            'pagination' => [
                'total' => $sidangs->total(),
                'page' => $sidangs->currentPage(),
                'per_page' => $sidangs->perPage(),
                'total_pages' => $sidangs->lastPage(),
            ],
        ]);
    }

    public function store(Request $request)
    {
        $request->validate([
            'mahasiswa_id' => 'required|exists:mahasiswa,id',
            'tanggal' => 'required|date',
            'jam_ruang' => 'required|string',
            'ketua_id' => 'required|exists:dosen,id',
            'sekretaris_id' => 'required|exists:dosen,id',
            'penguji1_id' => 'required|exists:dosen,id',
            'penguji2_id' => 'required|exists:dosen,id',
        ]);

        $sidang = SidangMunaqosah::create([
            'mahasiswa_id' => $request->mahasiswa_id,
            'tanggal' => $request->tanggal,
            'jam_ruang' => $request->jam_ruang,
            'ketua_id' => $request->ketua_id,
            'sekretaris_id' => $request->sekretaris_id,
            'penguji1_id' => $request->penguji1_id,
            'penguji2_id' => $request->penguji2_id,
            'status' => 'MENDATANG',
        ]);

        // Auto create 4 revisi munaqosah slots
        $pengujis = [
            ['peran' => 'KETUA', 'dosen_id' => $request->ketua_id],
            ['peran' => 'SEKRETARIS', 'dosen_id' => $request->sekretaris_id],
            ['peran' => 'PENGUJI_1', 'dosen_id' => $request->penguji1_id],
            ['peran' => 'PENGUJI_2', 'dosen_id' => $request->penguji2_id],
        ];

        foreach ($pengujis as $p) {
            RevisiMunaqosah::create([
                'sidang_id' => $sidang->id,
                'mahasiswa_id' => $request->mahasiswa_id,
                'dosen_id' => $p['dosen_id'],
                'peran_penguji' => $p['peran'],
                'catatan' => 'Catatan revisi pasca-sidang munaqosah belum diisi.',
                'status' => 'PENDING',
            ]);
        }

        // Update student step to 6 (Menunggu Ujian Munaqosah)
        $mhs = Mahasiswa::find($request->mahasiswa_id);
        if ($mhs) {
            $mhs->update([
                'step_tahap' => max($mhs->step_tahap, 6),
                'status_detail' => 'Terjadwal Ujian Munaqosah',
            ]);
        }

        return response()->json([
            'success' => true,
            'message' => 'Jadwal Sidang Munaqosah dan dewan penguji berhasil dibuat.',
            'data' => $sidang->load(['mahasiswa', 'ketua', 'sekretaris', 'penguji1', 'penguji2', 'revisis']),
        ]);
    }

    public function show($id)
    {
        $sidang = SidangMunaqosah::with(['mahasiswa.programStudi', 'ketua', 'sekretaris', 'penguji1', 'penguji2', 'revisis.dosen'])
            ->findOrFail($id);

        return response()->json([
            'success' => true,
            'data' => $sidang,
        ]);
    }

    public function updateNilai(Request $request, $id)
    {
        $sidang = SidangMunaqosah::findOrFail($id);
        $request->validate([
            'nilai_angka' => 'required|numeric|min:0|max:100',
            'nilai_huruf' => 'required|string',
            'status' => 'nullable|in:BERLANGSUNG,SELESAI',
        ]);

        $sidang->update([
            'nilai_angka' => $request->nilai_angka,
            'nilai_huruf' => $request->nilai_huruf,
            'status' => $request->status ?? 'SELESAI',
        ]);

        $mhs = Mahasiswa::find($sidang->mahasiswa_id);
        if ($mhs) {
            $mhs->update([
                'step_tahap' => max($mhs->step_tahap, 7),
                'status_detail' => 'Sidang Munaqosah Selesai / Revisi Pasca-Sidang',
            ]);
        }

        return response()->json([
            'success' => true,
            'message' => 'Nilai ujian munaqosah berhasil disimpan.',
            'data' => $sidang,
        ]);
    }

    public function updateRevisi(Request $request, $revisiId)
    {
        $revisi = RevisiMunaqosah::findOrFail($revisiId);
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

        // Check if all 4 revisi for this munaqosah are ACC
        $allAcc = RevisiMunaqosah::where('sidang_id', $revisi->sidang_id)
            ->where('status', '!=', 'ACC')
            ->count() === 0;

        if ($allAcc) {
            $mhs = Mahasiswa::find($revisi->mahasiswa_id);
            if ($mhs) {
                $mhs->update([
                    'step_tahap' => 8,
                    'status_detail' => 'Yudisium & Kelulusan Sarjana',
                ]);
            }
        }

        return response()->json([
            'success' => true,
            'message' => 'Catatan revisi munaqosah berhasil diperbarui.',
            'data' => $revisi->load('dosen'),
        ]);
    }
}
