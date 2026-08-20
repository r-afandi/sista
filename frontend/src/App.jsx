import React, { useState, useEffect } from 'react';
import Sidebar from './components/Sidebar';
import Topbar from './components/Topbar';
import LoginView from './views/LoginView';
import DashboardView from './views/DashboardView';
import DosenView from './views/DosenView';
import DosenDetailView from './views/DosenDetailView';
import MahasiswaView from './views/MahasiswaView';
import MahasiswaDetailView from './views/MahasiswaDetailView';
import SidangView from './views/SidangView';
import SettingsView from './views/SettingsView';

export default function App() {
  const [user, setUser] = useState(null);
  const [currentTab, setCurrentTab] = useState('dashboard');
  const [initializing, setInitializing] = useState(true);
  const [isMobileOpen, setIsMobileOpen] = useState(false);

  // Detail Page Routing States
  const [detailType, setDetailType] = useState(null); // null | 'mahasiswa' | 'dosen'
  const [selectedDetailId, setSelectedDetailId] = useState(null);

  useEffect(() => {
    const savedUser = localStorage.getItem('sitas_user');
    const token = localStorage.getItem('sitas_token');
    if (savedUser && token) {
      try {
        setUser(JSON.parse(savedUser));
      } catch (e) {
        localStorage.removeItem('sitas_user');
        localStorage.removeItem('sitas_token');
      }
    }
    setInitializing(false);
  }, []);

  const handleLoginSuccess = (userData) => {
    setUser(userData);
    setCurrentTab('dashboard');
    setDetailType(null);
  };

  const handleLogout = () => {
    localStorage.removeItem('sitas_token');
    localStorage.removeItem('sitas_user');
    setUser(null);
    setDetailType(null);
  };

  const handleTabChange = (tabId) => {
    setCurrentTab(tabId);
    setDetailType(null);
    setSelectedDetailId(null);
    setIsMobileOpen(false);
  };

  const handleOpenMahasiswaDetail = (mhsId) => {
    setSelectedDetailId(mhsId);
    setDetailType('mahasiswa');
    setIsMobileOpen(false);
  };

  const handleOpenDosenDetail = (dosenId) => {
    setSelectedDetailId(dosenId);
    setDetailType('dosen');
    setIsMobileOpen(false);
  };

  const handleBackToList = () => {
    setDetailType(null);
    setSelectedDetailId(null);
  };

  if (initializing) {
    return (
      <div className="min-h-screen bg-emerald-950 flex items-center justify-center text-white text-sm font-bold">
        Memuat SITAS FUADAH UIN Salatiga...
      </div>
    );
  }

  if (!user) {
    return <LoginView onLoginSuccess={handleLoginSuccess} />;
  }

  // Check if role is Pembimbing (DOSEN) navigating to Dosen menu
  const isPembimbingDosenTab = user.role === 'DOSEN' && currentTab === 'dosen' && user.dosen_id;
  const isMahasiswaMhsTab = user.role === 'MAHASISWA' && currentTab === 'mahasiswa' && user.mahasiswa_id;

  return (
    <div className="flex min-h-screen bg-slate-50 font-sans antialiased text-slate-800">
      {/* Sidebar */}
      <Sidebar 
        currentTab={currentTab} 
        setCurrentTab={handleTabChange} 
        user={user} 
        isMobileOpen={isMobileOpen}
        setIsMobileOpen={setIsMobileOpen}
      />

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0">
        <Topbar 
          user={user} 
          onLogout={handleLogout} 
          onToggleMobileMenu={() => setIsMobileOpen(!isMobileOpen)}
        />

        <main className="flex-1 p-3 sm:p-6 md:p-8 max-w-7xl w-full mx-auto">
          {/* Full Page Detail Views */}
          {detailType === 'mahasiswa' && (
            <MahasiswaDetailView
              mahasiswaId={selectedDetailId}
              onBack={handleBackToList}
              user={user}
            />
          )}

          {detailType === 'dosen' && (
            <DosenDetailView
              dosenId={selectedDetailId}
              onBack={handleBackToList}
              onViewMahasiswaDetail={handleOpenMahasiswaDetail}
              user={user}
            />
          )}

          {/* Direct Role Views for Pembimbing and Mahasiswa */}
          {!detailType && isPembimbingDosenTab && (
            <DosenDetailView
              dosenId={user.dosen_id}
              onBack={() => handleTabChange('dashboard')}
              onViewMahasiswaDetail={handleOpenMahasiswaDetail}
              user={user}
            />
          )}

          {!detailType && isMahasiswaMhsTab && (
            <MahasiswaDetailView
              mahasiswaId={user.mahasiswa_id}
              onBack={() => handleTabChange('dashboard')}
              user={user}
            />
          )}

          {/* Standard Page Views for Admin/Staf */}
          {!detailType && !isPembimbingDosenTab && !isMahasiswaMhsTab && (
            <>
              {currentTab === 'dashboard' && (
                <DashboardView 
                  user={user} 
                  onViewMahasiswaDetail={handleOpenMahasiswaDetail} 
                />
              )}
              {currentTab === 'dosen' && (
                <DosenView 
                  user={user} 
                  onViewDosenDetail={handleOpenDosenDetail} 
                />
              )}
              {currentTab === 'mahasiswa' && (
                <MahasiswaView 
                  user={user} 
                  onViewMahasiswaDetail={handleOpenMahasiswaDetail} 
                />
              )}
              {(currentTab === 'sidang' || currentTab === 'sempro' || currentTab === 'munaqosah') && (
                <SidangView user={user} />
              )}
              {currentTab === 'settings' && (
                <SettingsView user={user} />
              )}
            </>
          )}
        </main>
      </div>
    </div>
  );
}
