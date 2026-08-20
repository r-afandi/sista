import React, { useState } from 'react';
import { KeyRound, User, Lock, GraduationCap, AlertCircle } from 'lucide-react';
import api from '../api';

export default function LoginView({ onLoginSuccess }) {
  const [username, setUsername] = useState('admin');
  const [password, setPassword] = useState('fuadah');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      const res = await api.post('/auth/login', { username, password });
      if (res.data.success) {
        const { token, user } = res.data.data;
        localStorage.setItem('sitas_token', token);
        localStorage.setItem('sitas_user', JSON.stringify(user));
        onLoginSuccess(user);
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Gagal masuk. Periksa username dan password Anda.');
    } finally {
      setLoading(false);
    }
  };

  const handleQuickLogin = (u, p) => {
    setUsername(u);
    setPassword(p);
  };

  return (
    <div className="min-h-screen bg-slate-950 flex items-center justify-center p-4 relative overflow-hidden">
      {/* Background decoration */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[800px] h-[500px] bg-emerald-600/15 blur-[120px] rounded-full pointer-events-none" />

      <div className="w-full max-w-md bg-white/95 backdrop-blur-md rounded-3xl shadow-2xl border border-white/20 p-5 sm:p-8 relative z-10">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="w-16 h-16 bg-emerald-800 text-emerald-200 rounded-2xl mx-auto flex items-center justify-center shadow-lg shadow-emerald-950/20 mb-4 border border-emerald-600/30">
            <GraduationCap className="w-9 h-9" />
          </div>
          <h1 className="text-2xl font-black text-slate-900 tracking-tight">SITAS FUADAH</h1>
          <p className="text-sm text-slate-500 font-medium mt-1">Sistem Informasi Tugas Akhir & Skripsi UIN Salatiga</p>
        </div>

        {error && (
          <div className="mb-6 p-4 bg-rose-50 border border-rose-200 rounded-xl text-rose-700 text-xs font-semibold flex items-center gap-2.5">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {/* Login Form */}
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1.5 uppercase tracking-wider">Username / NIP / NIM</label>
            <div className="relative">
              <User className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
              <input
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                required
                className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm font-medium focus:ring-2 focus:ring-emerald-600 focus:bg-white transition-all outline-none"
                placeholder="Masukkan username atau NIP"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1.5 uppercase tracking-wider">Password</label>
            <div className="relative">
              <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm font-medium focus:ring-2 focus:ring-emerald-600 focus:bg-white transition-all outline-none"
                placeholder="Masukkan password"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full mt-2 py-3 bg-emerald-800 hover:bg-emerald-900 text-white font-bold text-sm rounded-xl shadow-lg shadow-emerald-950/20 transition-all cursor-pointer disabled:opacity-50"
          >
            {loading ? 'Memproses Login...' : 'Masuk ke Dasbor'}
          </button>
        </form>

        {/* Preset quick logins */}
        <div className="mt-8 pt-6 border-t border-slate-200">
          <p className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-3 text-center">Akun Bawaan (Quick Login)</p>
          <div className="grid grid-cols-2 gap-2 text-xs">
            <button
              type="button"
              onClick={() => handleQuickLogin('admin', 'fuadah')}
              className="px-2.5 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 font-medium rounded-lg text-left truncate transition-colors cursor-pointer"
            >
              👑 <span className="font-bold">Admin Prodi</span>
            </button>
            <button
              type="button"
              onClick={() => handleQuickLogin('staf_hadis', '12345')}
              className="px-2.5 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 font-medium rounded-lg text-left truncate transition-colors cursor-pointer"
            >
              📋 <span className="font-bold">Staf</span>
            </button>
            <button
              type="button"
              onClick={() => handleQuickLogin('198001012005011001', 'dosen123')}
              className="px-2.5 py-2 bg-slate-100 hover:bg-emerald-100 text-emerald-900 font-medium rounded-lg text-left truncate transition-colors border border-emerald-300/50 cursor-pointer"
            >
              👨‍🏫 <span className="font-bold">Pembimbing</span>
            </button>
            <button
              type="button"
              onClick={() => handleQuickLogin('53050221001', 'mhs123')}
              className="px-2.5 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 font-medium rounded-lg text-left truncate transition-colors cursor-pointer"
            >
              👨‍🎓 <span className="font-bold">Mahasiswa</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
