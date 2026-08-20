<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\LogbookBimbingan;
use App\Models\Mahasiswa;
use Illuminate\Http\Request;

class LogbookController extends Controller
{
    public function index(Request $request)
    {
        $user = $request->user();
        $query = LogbookBimbingan::with(['mahasiswa.programStudi', 'dosen']);

        if ($user->role === 'MAHASISWA' && $user->mahasiswa) {
            $query->where('mahasiswa_id', $user->mahasiswa->id);
        } elseif ($user->role === 'DOSEN' && $user->dosen) {
            $query->where('dosen_id', $user->dosen->id);
        } elseif (in_array($user->role, ['KAPRODI', 'STAF_PRODI']) && $user->prodi_id) {
            $query->whereHas('mahasiswa', function ($q) use ($user) {
                $q->where('prodi_id', $user->prodi_id);
            });
        } elseif ($request->has('prodi_id') && $request->prodi_id !== 'ALL' && ! empty($request->prodi_id)) {
            $query->whereHas('mahasiswa', function ($q) use ($request) {
                $q->where('prodi_id', $request->prodi_id);
            });
        }

        if ($request->has('mahasiswa_id') && $request->mahasiswa_id !== 'ALL' && ! empty($request->mahasiswa_id)) {
            $query->where('mahasiswa_id', $request->mahasiswa_id);
        }

        $perPage = $request->get('per_page', 10);
        $logbooks = $query->orderBy('tanggal', 'desc')->paginate($perPage);

        return response()->json([
            'success' => true,
            'data' => $logbooks->items(),
            'pagination' => [
                'total' => $logbooks->total(),
                'page' => $logbooks->currentPage(),
                'per_page' => $logbooks->perPage(),
                'total_pages' => $logbooks->lastPage(),
            ],
        ]);
    }

    public function store(Request $request)
    {
        $request->validate([
            'mahasiswa_id' => 'required|exists:mahasiswa,id',
            'dosen_id' => 'required|exists:dosen,id',
            'tanggal' => 'required|date',
            'peran' => 'nullable|string',
            'catatan' => 'required|string',
            'status' => 'required|in:ACC,REVISI,KONSULTASI_AWAL',
            'file_path' => 'nullable|string',
            'file_name' => 'nullable|string',
        ]);

        $filePath = $request->file_path;
        $fileName = $request->file_name;

        if ($request->hasFile('file')) {
            $file = $request->file('file');
            $fileName = $file->getClientOriginalName();
            $filePath = $file->store('logbook_attachments', 'public');
        }

        $logbook = LogbookBimbingan::create([
            'mahasiswa_id' => $request->mahasiswa_id,
            'dosen_id' => $request->dosen_id,
            'tanggal' => $request->tanggal,
            'peran' => $request->peran ?? 'Dosen Pembimbing Utama',
            'catatan' => $request->catatan,
            'status' => $request->status,
            'file_path' => $filePath,
            'file_name' => $fileName,
        ]);

        return response()->json([
            'success' => true,
            'message' => 'Catatan logbook bimbingan berhasil ditambahkan.',
            'data' => $logbook->load(['mahasiswa', 'dosen']),
        ]);
    }

    public function update(Request $request, $id)
    {
        $logbook = LogbookBimbingan::findOrFail($id);
        $request->validate([
            'tanggal' => 'sometimes|required|date',
            'peran' => 'nullable|string',
            'catatan' => 'sometimes|required|string',
            'status' => 'sometimes|required|in:ACC,REVISI,KONSULTASI_AWAL',
            'file_path' => 'nullable|string',
            'file_name' => 'nullable|string',
        ]);

        $data = $request->only(['tanggal', 'peran', 'catatan', 'status', 'file_path', 'file_name']);

        if ($request->hasFile('file')) {
            $file = $request->file('file');
            $data['file_name'] = $file->getClientOriginalName();
            $data['file_path'] = $file->store('logbook_attachments', 'public');
        }

        $logbook->update($data);

        return response()->json([
            'success' => true,
            'message' => 'Logbook bimbingan berhasil diperbarui.',
            'data' => $logbook->load(['mahasiswa', 'dosen']),
        ]);
    }

    public function destroy($id)
    {
        $logbook = LogbookBimbingan::findOrFail($id);
        $logbook->delete();

        return response()->json([
            'success' => true,
            'message' => 'Logbook bimbingan berhasil dihapus.',
        ]);
    }

    public function checkEligibility($mahasiswaId)
    {
        $accCount = LogbookBimbingan::where('mahasiswa_id', $mahasiswaId)
            ->where('status', 'ACC')
            ->count();

        return response()->json([
            'success' => true,
            'data' => [
                'mahasiswa_id' => (int) $mahasiswaId,
                'total_acc' => $accCount,
                'is_layak' => $accCount >= 8,
                'minimum_required' => 8,
            ],
        ]);
    }
}
