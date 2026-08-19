import React, { useState, useEffect } from 'react';
import Sidebar from './components/Sidebar';
import Topbar from './components/Topbar';
import LoginView from './views/LoginView';
import DashboardView from './views/DashboardView';
import DosenView from './views/DosenView';
import MahasiswaView from './views/MahasiswaView';
import AlurSkripsiView from './views/AlurSkripsiView';
import LogbookView from './views/LogbookView';
import SemproView from './views/SemproView';
import MunaqosahView from './views/MunaqosahView';
import SettingsView from './views/SettingsView';

export default function App() {
  const [user, setUser] = useState(null);
  const [currentTab, setCurrentTab] = useState('dashboard');
  const [initializing, setInitializing] = useState(true);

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
  };

  const handleLogout = () => {
    localStorage.removeItem('sitas_token');
    localStorage.removeItem('sitas_user');
    setUser(null);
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

  return (
    <div className="flex min-h-screen bg-slate-50 font-sans antialiased text-slate-800">
      {/* Sidebar */}
      <Sidebar currentTab={currentTab} setCurrentTab={setCurrentTab} user={user} />

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0">
        <Topbar user={user} onLogout={handleLogout} />

        <main className="flex-1 p-6 md:p-8 max-w-7xl w-full mx-auto">
          {currentTab === 'dashboard' && <DashboardView user={user} />}
          {currentTab === 'dosen' && <DosenView user={user} />}
          {currentTab === 'mahasiswa' && <MahasiswaView user={user} />}
          {currentTab === 'alur' && <AlurSkripsiView user={user} />}
          {currentTab === 'logbook' && <LogbookView user={user} />}
          {currentTab === 'sempro' && <SemproView user={user} />}
          {currentTab === 'munaqosah' && <MunaqosahView user={user} />}
          {currentTab === 'settings' && <SettingsView user={user} />}
        </main>
      </div>
    </div>
  );
}
