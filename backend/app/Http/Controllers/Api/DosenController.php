<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Dosen;
use App\Models\ProgramStudi;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Http;

class DosenController extends Controller
{
    public function index(Request $request)
    {
        $user = $request->user();
        $query = Dosen::with(['programStudi', 'mahasiswasBimbingan']);

        if (in_array($user->role, ['KAPRODI', 'STAF_PRODI']) && $user->prodi_id) {
            $query->where('prodi_id', $user->prodi_id);
        } elseif ($request->has('prodi_id') && $request->prodi_id !== 'ALL' && ! empty($request->prodi_id)) {
            $query->where('prodi_id', $request->prodi_id);
        }

        if ($request->has('search') && ! empty($request->search)) {
            $search = $request->search;
            $query->where(function ($q) use ($search) {
                $q->where('nama_gelar', 'like', "%{$search}%")
                    ->orWhere('nip', 'like', "%{$search}%");
            });
        }

        $perPage = $request->get('per_page', 10);
        $dosens = $query->orderBy('nama_gelar', 'asc')->paginate($perPage);

        $transformed = $dosens->getCollection()->map(function ($d) {
            return [
                'id' => $d->id,
                'nip' => $d->nip,
                'nama_gelar' => $d->nama_gelar,
                'prodi_id' => $d->prodi_id,
                'nama_prodi' => $d->programStudi ? $d->programStudi->nama_prodi : '-',
                'jumlah_bimbingan' => $d->mahasiswasBimbingan->count(),
            ];
        });

        return response()->json([
            'success' => true,
            'data' => $transformed,
            'pagination' => [
                'total' => $dosens->total(),
                'page' => $dosens->currentPage(),
                'per_page' => $dosens->perPage(),
                'total_pages' => $dosens->lastPage(),
            ],
        ]);
    }

    public function store(Request $request)
    {
        $request->validate([
            'nip' => 'required|string|unique:dosen,nip',
            'nama_gelar' => 'required|string',
            'prodi_id' => 'required|exists:program_studi,id',
        ]);

        $userDosen = User::create([
            'username' => $request->nip,
            'password' => Hash::make('dosen123'),
            'role' => 'DOSEN',
            'prodi_id' => $request->prodi_id,
            'nama_lengkap' => $request->nama_gelar,
            'is_active' => true,
        ]);

        $dosen = Dosen::create([
            'user_id' => $userDosen->id,
            'prodi_id' => $request->prodi_id,
            'nip' => $request->nip,
            'nama_gelar' => $request->nama_gelar,
        ]);

        return response()->json([
            'success' => true,
            'message' => 'Data dosen berhasil ditambahkan.',
            'data' => $dosen,
        ]);
    }

    public function update(Request $request, $id)
    {
        $dosen = Dosen::findOrFail($id);
        $request->validate([
            'nip' => 'required|string|unique:dosen,nip,' . $id,
            'nama_gelar' => 'required|string',
            'prodi_id' => 'required|exists:program_studi,id',
        ]);

        $dosen->update([
            'nip' => $request->nip,
            'nama_gelar' => $request->nama_gelar,
            'prodi_id' => $request->prodi_id,
        ]);

        if ($dosen->user) {
            $dosen->user->update([
                'username' => $request->nip,
                'nama_lengkap' => $request->nama_gelar,
                'prodi_id' => $request->prodi_id,
            ]);
        }

        return response()->json([
            'success' => true,
            'message' => 'Data dosen berhasil diperbarui.',
            'data' => $dosen,
        ]);
    }

    public function destroy($id)
    {
        $dosen = Dosen::findOrFail($id);
        if ($dosen->user) {
            $dosen->user->delete();
        }
        $dosen->delete();

        return response()->json([
            'success' => true,
            'message' => 'Data dosen berhasil dihapus.',
        ]);
    }

    public function mahasiswaBimbingan($id)
    {
        $dosen = Dosen::with(['mahasiswasBimbingan.programStudi', 'mahasiswasBimbingan.logbooks'])->findOrFail($id);

        $mhsList = $dosen->mahasiswasBimbingan->map(function ($mhs) {
            return [
                'id' => $mhs->id,
                'nim' => $mhs->nim,
                'nama_lengkap' => $mhs->nama_lengkap,
                'nama_prodi' => $mhs->programStudi ? $mhs->programStudi->nama_prodi : '-',
                'judul_skripsi' => $mhs->judul_skripsi ?? '-',
                'step_tahap' => $mhs->step_tahap,
                'status_detail' => $mhs->status_detail ?? "Tahap {$mhs->step_tahap}",
                'total_logbook_acc' => $mhs->logbooks->where('status', 'ACC')->count(),
            ];
        });

        return response()->json([
            'success' => true,
            'data' => [
                'dosen' => [
                    'id' => $dosen->id,
                    'nip' => $dosen->nip,
                    'nama_gelar' => $dosen->nama_gelar,
                ],
                'mahasiswa' => $mhsList,
            ],
        ]);
    }

    public function syncSheets(Request $request)
    {
        $request->validate([
            'sheet_csv_url' => 'required|url',
        ]);

        try {
            $response = Http::get($request->sheet_csv_url);
            if (! $response->successful()) {
                return response()->json([
                    'success' => false,
                    'message' => 'Gagal mengambil data dari Google Sheets CSV.',
                ], 400);
            }

            $lines = explode("\n", $response->body());
            $importedCount = 0;
            $prodis = ProgramStudi::all();

            foreach ($lines as $index => $line) {
                if ($index === 0 || trim($line) === '') continue; // Skip header
                $cols = str_getcsv($line);
                if (count($cols) >= 3) {
                    $nip = trim($cols[0]);
                    $namaGelar = trim($cols[1]);
                    $kodeProdi = trim($cols[2]);

                    $prodi = $prodis->where('kode', $kodeProdi)->first() ?? $prodis->first();
                    if ($nip && $namaGelar && $prodi) {
                        $dosen = Dosen::where('nip', $nip)->first();
                        if (! $dosen) {
                            $user = User::create([
                                'username' => $nip,
                                'password' => Hash::make('dosen123'),
                                'role' => 'DOSEN',
                                'prodi_id' => $prodi->id,
                                'nama_lengkap' => $namaGelar,
                                'is_active' => true,
                            ]);
                            Dosen::create([
                                'user_id' => $user->id,
                                'prodi_id' => $prodi->id,
                                'nip' => $nip,
                                'nama_gelar' => $namaGelar,
                            ]);
                            $importedCount++;
                        }
                    }
                }
            }

            return response()->json([
                'success' => true,
                'message' => "Berhasil memuat data GSheets CSV ({$importedCount} dosen baru ditambahkan).",
            ]);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Error sync: ' . $e->getMessage(),
            ], 500);
        }
    }
}
