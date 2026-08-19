import React from 'react';
import { LogOut, User as UserIcon, Shield } from 'lucide-react';

export default function Topbar({ user, onLogout }) {
  const getRoleBadge = (role) => {
    switch (role) {
      case 'ADMIN_FAKULTAS':
        return <span className="bg-purple-100 text-purple-800 border border-purple-200 text-xs px-2.5 py-0.5 rounded-full font-semibold">Admin Fakultas</span>;
      case 'KAPRODI':
        return <span className="bg-blue-100 text-blue-800 border border-blue-200 text-xs px-2.5 py-0.5 rounded-full font-semibold">Kaprodi</span>;
      case 'STAF_PRODI':
        return <span className="bg-amber-100 text-amber-800 border border-amber-200 text-xs px-2.5 py-0.5 rounded-full font-semibold">Staf Prodi</span>;
      case 'DOSEN':
        return <span className="bg-teal-100 text-teal-800 border border-teal-200 text-xs px-2.5 py-0.5 rounded-full font-semibold">Dosen</span>;
      case 'MAHASISWA':
        return <span className="bg-emerald-100 text-emerald-800 border border-emerald-200 text-xs px-2.5 py-0.5 rounded-full font-semibold">Mahasiswa</span>;
      default:
        return null;
    }
  };

  return (
    <header className="bg-white border-b border-slate-200 px-6 py-3.5 flex items-center justify-between shadow-xs sticky top-0 z-10">
      <div className="flex items-center gap-3">
        <h2 className="text-lg font-bold text-slate-800 tracking-tight">Sistem Informasi Tugas Akhir & Skripsi</h2>
        <span className="hidden md:inline text-slate-300">|</span>
        <span className="hidden md:inline-flex items-center gap-1.5 text-xs text-slate-500 font-medium bg-slate-100 px-2.5 py-1 rounded-md border border-slate-200">
          <Shield className="w-3.5 h-3.5 text-emerald-600" />
          FUADAH UIN Salatiga
        </span>
      </div>

      <div className="flex items-center gap-4">
        {/* User Info Card */}
        <div className="flex items-center gap-3 bg-slate-50 border border-slate-200 px-3 py-1.5 rounded-xl">
          <div className="w-8 h-8 rounded-full bg-emerald-700 text-white flex items-center justify-center font-bold text-xs shadow-xs">
            {user?.nama_lengkap?.charAt(0) || 'U'}
          </div>
          <div className="text-left hidden sm:block">
            <div className="text-xs font-bold text-slate-800 leading-tight">{user?.nama_lengkap || 'Pengguna'}</div>
            <div className="mt-0.5 flex items-center gap-1">
              {getRoleBadge(user?.role)}
            </div>
          </div>
        </div>

        {/* Logout Button */}
        <button
          onClick={onLogout}
          className="flex items-center gap-1.5 text-xs font-semibold text-rose-600 hover:text-rose-700 bg-rose-50 hover:bg-rose-100 border border-rose-200 px-3 py-2 rounded-lg transition-colors cursor-pointer"
          title="Keluar dari sistem"
        >
          <LogOut className="w-3.5 h-3.5" />
          <span className="hidden sm:inline">Keluar</span>
        </button>
      </div>
    </header>
  );
}
