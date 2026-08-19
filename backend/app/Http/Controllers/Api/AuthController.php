<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;

class AuthController extends Controller
{
    public function login(Request $request)
    {
        $request->validate([
            'username' => 'required|string',
            'password' => 'required|string',
        ]);

        $user = User::with('programStudi', 'dosen', 'mahasiswa')
            ->where('username', $request->username)
            ->first();

        if (! $user || ! Hash::check($request->password, $user->password)) {
            return response()->json([
                'success' => false,
                'message' => 'Username atau password tidak cocok.',
            ], 401);
        }

        if (! $user->is_active) {
            return response()->json([
                'success' => false,
                'message' => 'Akun Anda telah dinonaktifkan oleh administrator.',
            ], 403);
        }

        $token = $user->createToken('sitas_auth_token')->plainTextToken;

        return response()->json([
            'success' => true,
            'message' => 'Login berhasil.',
            'data' => [
                'token' => $token,
                'user' => [
                    'id' => $user->id,
                    'username' => $user->username,
                    'nama_lengkap' => $user->nama_lengkap,
                    'role' => $user->role,
                    'prodi_id' => $user->prodi_id,
                    'program_studi' => $user->programStudi ? $user->programStudi->nama_prodi : null,
                    'kode_prodi' => $user->programStudi ? $user->programStudi->kode : null,
                    'dosen_id' => $user->dosen ? $user->dosen->id : null,
                    'mahasiswa_id' => $user->mahasiswa ? $user->mahasiswa->id : null,
                ],
            ],
        ]);
    }

    public function me(Request $request)
    {
        $user = $request->user()->load('programStudi', 'dosen', 'mahasiswa');

        return response()->json([
            'success' => true,
            'data' => [
                'id' => $user->id,
                'username' => $user->username,
                'nama_lengkap' => $user->nama_lengkap,
                'role' => $user->role,
                'prodi_id' => $user->prodi_id,
                'program_studi' => $user->programStudi ? $user->programStudi->nama_prodi : null,
                'kode_prodi' => $user->programStudi ? $user->programStudi->kode : null,
                'dosen_id' => $user->dosen ? $user->dosen->id : null,
                'mahasiswa_id' => $user->mahasiswa ? $user->mahasiswa->id : null,
            ],
        ]);
    }

    public function logout(Request $request)
    {
        $request->user()->currentAccessToken()->delete();

        return response()->json([
            'success' => true,
            'message' => 'Berhasil keluar dari sistem.',
        ]);
    }

    public function changePassword(Request $request)
    {
        $request->validate([
            'old_password' => 'required|string',
            'new_password' => 'required|string|min:5',
        ]);

        $user = $request->user();

        if (! Hash::check($request->old_password, $user->password)) {
            return response()->json([
                'success' => false,
                'message' => 'Password lama tidak cocok.',
            ], 422);
        }

        $user->update([
            'password' => Hash::make($request->new_password),
        ]);

        return response()->json([
            'success' => true,
            'message' => 'Password berhasil diperbarui.',
        ]);
    }
}
