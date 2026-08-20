<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Mahasiswa;

use Illuminate\Http\Request;

class DashboardController extends Controller
{
    public function stats(Request $request)
    {
        $user = $request->user();
        $query = Mahasiswa::query();

        // Scope prodi filter if not ADMIN_FAKULTAS
        if (in_array($user->role, ['KAPRODI', 'STAF_PRODI']) && $user->prodi_id) {
            $query->where('prodi_id', $user->prodi_id);
        } elseif ($user->role === 'DOSEN' && $user->dosen) {
            $query->where('pembimbing_id', $user->dosen->id);
        } elseif ($request->has('prodi_id') && $request->prodi_id !== 'ALL' && $request->prodi_id != '') {
            $query->where('prodi_id', $request->prodi_id);
        }

        // Scope angkatan filter
        if ($request->has('angkatan') && $request->angkatan !== 'ALL' && ! empty($request->angkatan)) {
            $code = substr($request->angkatan, -2);
            $query->where('nim', 'like', "%{$code}%");
        }

        $totalMhs = (clone $query)->count();
        $bimbingan = (clone $query)->whereIn('step_tahap', [2, 3, 5])->count();
        $sempro = (clone $query)->where('step_tahap', 4)->count();
        $munaqosah = (clone $query)->whereIn('step_tahap', [6, 7])->count();
        $yudisium = (clone $query)->where('step_tahap', 8)->count();

        $stepCounts = [];
        for ($i = 1; $i <= 8; $i++) {
            $stepCounts[$i] = (clone $query)->where('step_tahap', $i)->count();
        }

        // Prodi Comparison Data for Chart
        $prodiComparison = \App\Models\ProgramStudi::all()->map(function ($p) {
            $total = \App\Models\Mahasiswa::where('prodi_id', $p->id)->count();
            $lulus = \App\Models\Mahasiswa::where('prodi_id', $p->id)->where('step_tahap', 8)->count();
            $avgStep = \App\Models\Mahasiswa::where('prodi_id', $p->id)->avg('step_tahap') ?? 0;
            return [
                'id' => $p->id,
                'kode' => $p->kode,
                'nama' => $p->nama_prodi,
                'total' => $total,
                'lulus' => $lulus,
                'avg_step' => round((float)$avgStep, 1),
            ];
        });

        // Angkatan Comparison Data for Chart
        $angkatanYears = ['2021', '2022', '2023', '2024', '2025'];
        $angkatanComparison = collect($angkatanYears)->map(function ($year) {
            $code = substr($year, -2);
            $total = \App\Models\Mahasiswa::where('nim', 'like', "%{$code}%")->count();
            $lulus = \App\Models\Mahasiswa::where('nim', 'like', "%{$code}%")->where('step_tahap', 8)->count();
            return [
                'year' => $year,
                'total' => $total,
                'lulus' => $lulus,
            ];
        });

        return response()->json([
            'success' => true,
            'data' => [
                'total_mhs' => $totalMhs,
                'bimbingan' => $bimbingan,
                'sempro' => $sempro,
                'munaqosah' => $munaqosah,
                'yudisium' => $yudisium,
                'step_counts' => $stepCounts,
                'prodi_comparison' => $prodiComparison,
                'angkatan_comparison' => $angkatanComparison,
            ],
        ]);
    }

    public function monitoring(Request $request)
    {
        $user = $request->user();
        $query = Mahasiswa::with(['programStudi', 'pembimbing', 'logbooks']);

        // Scoped filtering
        if (in_array($user->role, ['KAPRODI', 'STAF_PRODI']) && $user->prodi_id) {
            $query->where('prodi_id', $user->prodi_id);
        } elseif ($user->role === 'DOSEN' && $user->dosen) {
            $query->where('pembimbing_id', $user->dosen->id);
        } elseif ($user->role === 'MAHASISWA' && $user->mahasiswa) {
            $query->where('id', $user->mahasiswa->id);
        } elseif ($request->has('prodi_id') && $request->prodi_id !== 'ALL' && $request->prodi_id != '') {
            $query->where('prodi_id', $request->prodi_id);
        }

        // Scope angkatan filter
        if ($request->has('angkatan') && $request->angkatan !== 'ALL' && ! empty($request->angkatan)) {
            $code = substr($request->angkatan, -2);
            $query->where('nim', 'like', "%{$code}%");
        }

        // Search query
        if ($request->has('search') && ! empty($request->search)) {
            $search = $request->search;
            $query->where(function ($q) use ($search) {
                $q->where('nama_lengkap', 'like', "%{$search}%")
                    ->orWhere('nim', 'like', "%{$search}%")
                    ->orWhere('judul_skripsi', 'like', "%{$search}%");
            });
        }

        $perPage = $request->get('per_page', 10);
        $mahasiswas = $query->orderBy('created_at', 'desc')->paginate($perPage);

        $transformed = $mahasiswas->getCollection()->map(function ($mhs) {
            $accCount = $mhs->logbooks->where('status', 'ACC')->count();
            return [
                'id' => $mhs->id,
                'nim' => $mhs->nim,
                'nama_lengkap' => $mhs->nama_lengkap,
                'prodi' => $mhs->programStudi ? $mhs->programStudi->nama_prodi : '-',
                'kode_prodi' => $mhs->programStudi ? $mhs->programStudi->kode : '-',
                'dospem' => $mhs->pembimbing ? $mhs->pembimbing->nama_gelar : 'Belum Di-plotting',
                'pembimbing_id' => $mhs->pembimbing_id,
                'judul_skripsi' => $mhs->judul_skripsi ?? '-',
                'step_tahap' => $mhs->step_tahap,
                'status_detail' => $mhs->status_detail ?? "Tahap {$mhs->step_tahap}",
                'frekuensi_bimbingan' => $accCount,
                'is_layak_sempro' => $accCount >= 8,
            ];
        });

        return response()->json([
            'success' => true,
            'data' => $transformed,
            'pagination' => [
                'total' => $mahasiswas->total(),
                'page' => $mahasiswas->currentPage(),
                'per_page' => $mahasiswas->perPage(),
                'total_pages' => $mahasiswas->lastPage(),
            ],
        ]);
    }
}
