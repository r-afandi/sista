import React from 'react';
import { 
  LayoutDashboard, 
  Users, 
  UserCheck, 
  CalendarDays, 
  Settings, 
  GraduationCap,
  X
} from 'lucide-react';

export default function Sidebar({ currentTab, setCurrentTab, user, isMobileOpen, setIsMobileOpen }) {
  const role = user?.role || 'MAHASISWA';

  const navItems = [
    { id: 'dashboard', label: 'Dasbor Utama', icon: LayoutDashboard, roles: ['ADMIN_FAKULTAS', 'ADMIN_PRODI', 'KAPRODI', 'STAF_PRODI', 'DOSEN', 'MAHASISWA'] },
    { id: 'dosen', label: 'Dosen Pembimbing', icon: UserCheck, roles: ['ADMIN_FAKULTAS', 'ADMIN_PRODI', 'KAPRODI', 'STAF_PRODI', 'DOSEN'] },
    { id: 'mahasiswa', label: 'Data Mahasiswa', icon: Users, roles: ['ADMIN_FAKULTAS', 'ADMIN_PRODI', 'KAPRODI', 'STAF_PRODI', 'DOSEN'] },
    { id: 'sidang', label: 'Kalender Sidang', icon: CalendarDays, roles: ['ADMIN_FAKULTAS', 'ADMIN_PRODI', 'KAPRODI', 'STAF_PRODI', 'DOSEN', 'MAHASISWA'] },
    { id: 'settings', label: 'Pengaturan Akun', icon: Settings, roles: ['ADMIN_FAKULTAS', 'ADMIN_PRODI', 'KAPRODI', 'STAF_PRODI', 'DOSEN', 'MAHASISWA'] },
  ];

  const filteredNav = navItems.filter(item => item.roles.includes(role));

  const handleSelectNav = (tabId) => {
    setCurrentTab(tabId);
    if (setIsMobileOpen) {
      setIsMobileOpen(false);
    }
  };

  const sidebarContent = (
    <div className="flex flex-col h-full bg-emerald-950 text-emerald-100 border-r border-emerald-800/50">
      {/* Brand Header */}
      <div className="p-5 border-b border-emerald-800/60 bg-emerald-900/40 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-emerald-700/80 flex items-center justify-center text-white shadow-inner font-bold text-xl border border-emerald-500/30">
            <GraduationCap className="w-6 h-6 text-emerald-300" />
          </div>
          <div>
            <h1 className="font-extrabold text-lg text-white tracking-wide leading-tight">SITAS FUADAH</h1>
            <p className="text-xs text-emerald-300 font-medium">UIN Salatiga</p>
          </div>
        </div>
        {/* Mobile Close Button */}
        <button
          onClick={() => setIsMobileOpen && setIsMobileOpen(false)}
          className="md:hidden p-1.5 rounded-lg text-emerald-300 hover:text-white hover:bg-emerald-800/60 transition-colors"
          aria-label="Tutup Menu"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      {/* Navigation Items */}
      <nav className="flex-1 p-4 space-y-1.5 overflow-y-auto">
        <div className="px-3 py-1.5 text-[11px] font-semibold uppercase tracking-wider text-emerald-400">
          Menu Sistem
        </div>
        {filteredNav.map((item) => {
          const Icon = item.icon;
          const isActive = currentTab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => handleSelectNav(item.id)}
              className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-lg text-sm font-medium transition-all duration-150 cursor-pointer ${
                isActive
                  ? 'bg-emerald-700 text-white shadow-md shadow-emerald-950/40 font-semibold border-l-4 border-emerald-300'
                  : 'text-emerald-200/80 hover:bg-emerald-900/60 hover:text-white'
              }`}
            >
              <Icon className={`w-4 h-4 ${isActive ? 'text-emerald-200' : 'text-emerald-400'}`} />
              <span>{item.label}</span>
            </button>
          );
        })}
      </nav>

      {/* Scope Footer */}
      <div className="p-4 border-t border-emerald-900/80 bg-emerald-900/20 text-xs text-emerald-300">
        <div className="flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
          <span className="font-medium truncate">{user?.program_studi || 'Semua Program Studi'}</span>
        </div>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop Sidebar (Permanent) */}
      <aside className="hidden md:flex w-64 h-screen sticky top-0 shadow-xl flex-shrink-0 z-20">
        {sidebarContent}
      </aside>

      {/* Mobile Drawer (Slide-over) */}
      {isMobileOpen && (
        <div className="md:hidden fixed inset-0 z-50 flex">
          {/* Backdrop */}
          <div
            className="fixed inset-0 bg-slate-950/70 backdrop-blur-xs transition-opacity"
            onClick={() => setIsMobileOpen(false)}
          />
          {/* Drawer Container */}
          <div className="relative w-72 max-w-[80vw] h-full shadow-2xl z-10 transition-transform duration-300 ease-in-out">
            {sidebarContent}
          </div>
        </div>
      )}
    </>
  );
}
