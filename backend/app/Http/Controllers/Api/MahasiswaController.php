<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Mahasiswa;
use App\Models\ProgramStudi;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;

class MahasiswaController extends Controller
{
    public function index(Request $request)
    {
        $user = $request->user();
        $query = Mahasiswa::with(['programStudi', 'pembimbing', 'logbooks']);

        if (in_array($user->role, ['KAPRODI', 'STAF_PRODI']) && $user->prodi_id) {
            $query->where('prodi_id', $user->prodi_id);
        } elseif ($user->role === 'DOSEN' && $user->dosen) {
            $query->where('pembimbing_id', $user->dosen->id);
        } elseif ($request->has('prodi_id') && $request->prodi_id !== 'ALL' && ! empty($request->prodi_id)) {
            $query->where('prodi_id', $request->prodi_id);
        }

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

        $transformed = $mahasiswas->getCollection()->map(function ($m) {
            return [
                'id' => $m->id,
                'nim' => $m->nim,
                'nama_lengkap' => $m->nama_lengkap,
                'prodi_id' => $m->prodi_id,
                'nama_prodi' => $m->programStudi ? $m->programStudi->nama_prodi : '-',
                'pembimbing_id' => $m->pembimbing_id,
                'dospem' => $m->pembimbing ? $m->pembimbing->nama_gelar : 'Belum Di-plotting',
                'judul_skripsi' => $m->judul_skripsi ?? '-',
                'step_tahap' => $m->step_tahap,
                'status_detail' => $m->status_detail ?? "Tahap {$m->step_tahap}",
                'total_acc' => $m->logbooks->where('status', 'ACC')->count(),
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

    public function generateNim(Request $request)
    {
        $request->validate([
            'prodi_id' => 'required|exists:program_studi,id',
        ]);

        $prodi = ProgramStudi::findOrFail($request->prodi_id);
        $count = Mahasiswa::where('prodi_id', $prodi->id)->count() + 1;
        $yearDigits = date('21'); // Default batch year e.g. 21
        $suffix = str_pad($count, 3, '0', STR_PAD_LEFT);
        $generatedNim = $prodi->prefix_nim . $yearDigits . $suffix;

        return response()->json([
            'success' => true,
            'data' => [
                'prefix_nim' => $prodi->prefix_nim,
                'suggested_nim' => $generatedNim,
            ],
        ]);
    }

    public function store(Request $request)
    {
        $request->validate([
            'nim' => 'required|string|unique:mahasiswa,nim',
            'nama_lengkap' => 'required|string',
            'prodi_id' => 'required|exists:program_studi,id',
            'pembimbing_id' => 'nullable|exists:dosen,id',
            'judul_skripsi' => 'nullable|string',
        ]);

        $userMhs = User::create([
            'username' => $request->nim,
            'password' => Hash::make('mhs123'),
            'role' => 'MAHASISWA',
            'prodi_id' => $request->prodi_id,
            'nama_lengkap' => $request->nama_lengkap,
            'is_active' => true,
        ]);

        $mhs = Mahasiswa::create([
            'user_id' => $userMhs->id,
            'prodi_id' => $request->prodi_id,
            'nim' => $request->nim,
            'nama_lengkap' => $request->nama_lengkap,
            'pembimbing_id' => $request->pembimbing_id,
            'judul_skripsi' => $request->judul_skripsi,
            'step_tahap' => 1,
            'status_detail' => 'Pengajuan Judul & Proposal',
        ]);

        return response()->json([
            'success' => true,
            'message' => 'Data mahasiswa berhasil ditambahkan.',
            'data' => $mhs,
        ]);
    }

    public function show($id)
    {
        $mhs = Mahasiswa::with(['programStudi', 'pembimbing', 'logbooks.dosen', 'seminarProposals.revisis', 'sidangMunaqosahs.revisis'])
            ->findOrFail($id);

        return response()->json([
            'success' => true,
            'data' => $mhs,
        ]);
    }

    public function update(Request $request, $id)
    {
        $mhs = Mahasiswa::findOrFail($id);
        $request->validate([
            'nim' => 'required|string|unique:mahasiswa,nim,' . $id,
            'nama_lengkap' => 'required|string',
            'prodi_id' => 'required|exists:program_studi,id',
            'pembimbing_id' => 'nullable|exists:dosen,id',
            'judul_skripsi' => 'nullable|string',
        ]);

        $mhs->update([
            'nim' => $request->nim,
            'nama_lengkap' => $request->nama_lengkap,
            'prodi_id' => $request->prodi_id,
            'pembimbing_id' => $request->pembimbing_id,
            'judul_skripsi' => $request->judul_skripsi,
        ]);

        if ($mhs->user) {
            $mhs->user->update([
                'username' => $request->nim,
                'nama_lengkap' => $request->nama_lengkap,
                'prodi_id' => $request->prodi_id,
            ]);
        }

        return response()->json([
            'success' => true,
            'message' => 'Data mahasiswa berhasil diperbarui.',
            'data' => $mhs,
        ]);
    }

    public function updateStep(Request $request, $id)
    {
        $request->validate([
            'step_tahap' => 'required|integer|min:1|max:8',
            'status_detail' => 'required|string',
        ]);

        $mhs = Mahasiswa::findOrFail($id);
        $mhs->update([
            'step_tahap' => $request->step_tahap,
            'status_detail' => $request->status_detail,
        ]);

        return response()->json([
            'success' => true,
            'message' => "Tahapan alur mahasiswa berhasil diubah ke Tahap {$request->step_tahap}.",
            'data' => $mhs,
        ]);
    }

    public function plottingDospem(Request $request, $id)
    {
        $request->validate([
            'pembimbing_id' => 'required|exists:dosen,id',
        ]);

        $mhs = Mahasiswa::findOrFail($id);
        $mhs->update([
            'pembimbing_id' => $request->pembimbing_id,
            'step_tahap' => max($mhs->step_tahap, 2),
            'status_detail' => 'Plotting Dosen Pembimbing Selesai',
        ]);

        return response()->json([
            'success' => true,
            'message' => 'Dosen Pembimbing berhasil ditugaskan.',
            'data' => $mhs,
        ]);
    }

    public function destroy($id)
    {
        $mhs = Mahasiswa::findOrFail($id);
        if ($mhs->user) {
            $mhs->user->delete();
        }
        $mhs->delete();

        return response()->json([
            'success' => true,
            'message' => 'Data mahasiswa berhasil dihapus.',
        ]);
    }
}
