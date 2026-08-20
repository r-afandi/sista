import React from 'react';
import { LogOut, Shield, Menu } from 'lucide-react';

export default function Topbar({ user, onLogout, onToggleMobileMenu }) {
  const getRoleBadge = (role) => {
    switch (role) {
      case 'ADMIN_FAKULTAS':
      case 'ADMIN_PRODI':
      case 'KAPRODI':
        return <span className="bg-purple-100 text-purple-800 border border-purple-200 text-xs px-2 py-0.5 rounded-full font-bold">Admin</span>;
      case 'STAF_PRODI':
        return <span className="bg-amber-100 text-amber-800 border border-amber-200 text-xs px-2 py-0.5 rounded-full font-bold">Staf</span>;
      case 'DOSEN':
        return <span className="bg-teal-100 text-teal-800 border border-teal-200 text-xs px-2 py-0.5 rounded-full font-bold">Pembimbing</span>;
      case 'MAHASISWA':
        return <span className="bg-emerald-100 text-emerald-800 border border-emerald-200 text-xs px-2 py-0.5 rounded-full font-bold">Mahasiswa</span>;
      default:
        return <span className="bg-slate-100 text-slate-800 border text-xs px-2 py-0.5 rounded-full font-bold">{role || 'Pengguna'}</span>;
    }
  };

  return (
    <header className="bg-white border-b border-slate-200 px-4 sm:px-6 py-3 flex items-center justify-between shadow-xs sticky top-0 z-10">
      <div className="flex items-center gap-2.5 sm:gap-3">
        {/* Hamburger button on mobile */}
        <button
          onClick={onToggleMobileMenu}
          className="md:hidden p-2 rounded-lg text-slate-600 hover:bg-slate-100 border border-slate-200 focus:outline-none cursor-pointer"
          aria-label="Buka Menu"
        >
          <Menu className="w-5 h-5 text-emerald-800" />
        </button>

        <div>
          <h2 className="text-sm sm:text-lg font-bold text-slate-900 tracking-tight leading-snug">
            <span className="hidden sm:inline">Sistem Informasi Tugas Akhir & Skripsi</span>
            <span className="sm:hidden font-extrabold text-emerald-900">SITAS FUADAH</span>
          </h2>
        </div>

        <span className="hidden lg:inline text-slate-300">|</span>
        <span className="hidden lg:inline-flex items-center gap-1.5 text-xs text-slate-500 font-medium bg-slate-100 px-2.5 py-1 rounded-md border border-slate-200">
          <Shield className="w-3.5 h-3.5 text-emerald-600" />
          FUADAH UIN Salatiga
        </span>
      </div>

      <div className="flex items-center gap-2 sm:gap-4">
        {/* User Info Card */}
        <div className="flex items-center gap-2 sm:gap-3 bg-slate-50 border border-slate-200 px-2.5 sm:px-3 py-1 rounded-xl">
          <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-full bg-emerald-800 text-white flex items-center justify-center font-bold text-xs shadow-xs">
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
          className="flex items-center gap-1.5 text-xs font-semibold text-rose-600 hover:text-rose-700 bg-rose-50 hover:bg-rose-100 border border-rose-200 px-2.5 sm:px-3 py-1.5 sm:py-2 rounded-lg transition-colors cursor-pointer"
          title="Keluar dari sistem"
        >
          <LogOut className="w-4 h-4 sm:w-3.5 sm:h-3.5" />
          <span className="hidden sm:inline">Keluar</span>
        </button>
      </div>
    </header>
  );
}
