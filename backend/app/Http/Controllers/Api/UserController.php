<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;

class UserController extends Controller
{
    public function index(Request $request)
    {
        $user = $request->user();
        if ($user->role !== 'ADMIN_FAKULTAS') {
            return response()->json(['success' => false, 'message' => 'Akses ditolak.'], 403);
        }

        $users = User::with('programStudi')->orderBy('created_at', 'desc')->paginate(10);

        return response()->json([
            'success' => true,
            'data' => $users->items(),
            'pagination' => [
                'total' => $users->total(),
                'page' => $users->currentPage(),
                'per_page' => $users->perPage(),
                'total_pages' => $users->lastPage(),
            ],
        ]);
    }

    public function store(Request $request)
    {
        $user = $request->user();
        if ($user->role !== 'ADMIN_FAKULTAS') {
            return response()->json(['success' => false, 'message' => 'Akses ditolak.'], 403);
        }

        $request->validate([
            'username' => 'required|string|unique:users,username',
            'password' => 'required|string|min:4',
            'role' => 'required|in:ADMIN_FAKULTAS,KAPRODI,STAF_PRODI,DOSEN,MAHASISWA',
            'prodi_id' => 'nullable|exists:program_studi,id',
            'nama_lengkap' => 'required|string',
        ]);

        $newUser = User::create([
            'username' => $request->username,
            'password' => Hash::make($request->password),
            'role' => $request->role,
            'prodi_id' => $request->prodi_id,
            'nama_lengkap' => $request->nama_lengkap,
            'is_active' => true,
        ]);

        return response()->json([
            'success' => true,
            'message' => 'Akun baru berhasil didaftarkan.',
            'data' => $newUser,
        ]);
    }

    public function toggleActive(Request $request, $id)
    {
        $authUser = $request->user();
        if ($authUser->role !== 'ADMIN_FAKULTAS') {
            return response()->json(['success' => false, 'message' => 'Akses ditolak.'], 403);
        }

        $user = User::findOrFail($id);
        $user->update(['is_active' => ! $user->is_active]);

        return response()->json([
            'success' => true,
            'message' => 'Status aktif akun berhasil diubah.',
            'data' => $user,
        ]);
    }
}
