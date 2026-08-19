import React, { useState, useEffect } from 'react';
import { Settings, Lock, UserPlus, Shield, UserCheck, CheckCircle2 } from 'lucide-react';
import api from '../api';

export default function SettingsView({ user }) {
  const [oldPassword, setOldPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [passMsg, setPassMsg] = useState(null);

  // User management for ADMIN_FAKULTAS
  const [usersList, setUsersList] = useState([]);
  const [prodis, setProdis] = useState([]);
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('12345');
  const [role, setRole] = useState('KAPRODI');
  const [prodiId, setProdiId] = useState('');
  const [namaLengkap, setNamaLengkap] = useState('');
  const [userMsg, setUserMsg] = useState(null);

  useEffect(() => {
    if (user?.role === 'ADMIN_FAKULTAS') {
      fetchUsers();
      fetchProdis();
    }
  }, [user]);

  const fetchUsers = async () => {
    try {
      const res = await api.get('/users');
      if (res.data.success) setUsersList(res.data.data);
    } catch (e) { console.error(e); }
  };

  const fetchProdis = async () => {
    try {
      const res = await api.get('/prodi');
      if (res.data.success) {
        setProdis(res.data.data);
        if (res.data.data.length > 0) setProdiId(res.data.data[0].id);
      }
    } catch (e) { console.error(e); }
  };

  const handleChangePassword = async (e) => {
    e.preventDefault();
    setPassMsg(null);
    try {
      const res = await api.put('/auth/change-password', {
        old_password: oldPassword,
        new_password: newPassword,
      });
      if (res.data.success) {
        setPassMsg({ type: 'success', text: 'Password berhasil diperbarui!' });
        setOldPassword(''); setNewPassword('');
      }
    } catch (err) {
      setPassMsg({ type: 'error', text: err.response?.data?.message || 'Gagal mengubah password.' });
    }
  };

  const handleCreateUser = async (e) => {
    e.preventDefault();
    setUserMsg(null);
    try {
      const res = await api.post('/users', {
        username,
        password,
        role,
        prodi_id: prodiId || null,
        nama_lengkap: namaLengkap,
      });
      if (res.data.success) {
        setUserMsg({ type: 'success', text: 'Akun pengguna baru berhasil didaftarkan!' });
        setUsername(''); setNamaLengkap('');
        fetchUsers();
      }
    } catch (err) {
      setUserMsg({ type: 'error', text: err.response?.data?.message || 'Gagal membuat pengguna.' });
    }
  };

  const handleToggleActive = async (userId) => {
    try {
      const res = await api.put(`/users/${userId}/toggle-active`);
      if (res.data.success) fetchUsers();
    } catch (e) { console.error(e); }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs">
        <h2 className="text-xl font-black text-slate-800 tracking-tight">Pengaturan Akun & Manajemen Hak Akses</h2>
        <p className="text-xs text-slate-500 mt-1">Pergantian kata sandi dan manajemen pengguna sistem berbasis peran (RBAC)</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Change Password Card */}
        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs h-fit">
          <div className="flex items-center gap-2 mb-4">
            <Lock className="w-5 h-5 text-emerald-700" />
            <h3 className="font-extrabold text-slate-800 text-sm">Ganti Password Akun</h3>
          </div>

          {passMsg && (
            <div className={`p-3 rounded-xl mb-4 text-xs font-bold ${passMsg.type === 'success' ? 'bg-emerald-100 text-emerald-800' : 'bg-rose-100 text-rose-800'}`}>
              {passMsg.text}
            </div>
          )}

          <form onSubmit={handleChangePassword} className="space-y-4 text-xs">
            <div>
              <label className="block font-bold text-slate-700 mb-1">Password Saat Ini</label>
              <input type="password" value={oldPassword} onChange={e => setOldPassword(e.target.value)} required className="w-full p-2.5 border rounded-xl" />
            </div>

            <div>
              <label className="block font-bold text-slate-700 mb-1">Password Baru (min. 5 karakter)</label>
              <input type="password" value={newPassword} onChange={e => setNewPassword(e.target.value)} required className="w-full p-2.5 border rounded-xl" />
            </div>

            <button type="submit" className="w-full py-3 bg-emerald-800 text-white font-bold rounded-xl shadow-md cursor-pointer">
              Perbarui Password
            </button>
          </form>
        </div>

        {/* User Generator & Management (Admin Fakultas Only) */}
        {user?.role === 'ADMIN_FAKULTAS' && (
          <div className="lg:col-span-2 space-y-6">
            <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs">
              <div className="flex items-center gap-2 mb-4">
                <UserPlus className="w-5 h-5 text-emerald-700" />
                <h3 className="font-extrabold text-slate-800 text-sm">Pendaftaran Akun Pengguna Baru (Admin Only)</h3>
              </div>

              {userMsg && (
                <div className={`p-3 rounded-xl mb-4 text-xs font-bold ${userMsg.type === 'success' ? 'bg-emerald-100 text-emerald-800' : 'bg-rose-100 text-rose-800'}`}>
                  {userMsg.text}
                </div>
              )}

              <form onSubmit={handleCreateUser} className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Username / NIP / NIM</label>
                  <input type="text" value={username} onChange={e => setUsername(e.target.value)} required className="w-full p-2.5 border rounded-xl font-mono" placeholder="username" />
                </div>

                <div>
                  <label className="block font-bold text-slate-700 mb-1">Password Bawaan</label>
                  <input type="text" value={password} onChange={e => setPassword(e.target.value)} required className="w-full p-2.5 border rounded-xl font-mono" />
                </div>

                <div>
                  <label className="block font-bold text-slate-700 mb-1">Role / Peran Pengguna</label>
                  <select value={role} onChange={e => setRole(e.target.value)} className="w-full p-2.5 border rounded-xl font-bold">
                    <option value="ADMIN_FAKULTAS">Admin Fakultas (Superadmin)</option>
                    <option value="KAPRODI">Kaprodi (Ketua Prodi)</option>
                    <option value="STAF_PRODI">Staf Administrasi Prodi</option>
                    <option value="DOSEN">Dosen Pembimbing / Penguji</option>
                    <option value="MAHASISWA">Mahasiswa</option>
                  </select>
                </div>

                <div>
                  <label className="block font-bold text-slate-700 mb-1">Scope Program Studi</label>
                  <select value={prodiId} onChange={e => setProdiId(e.target.value)} className="w-full p-2.5 border rounded-xl font-medium">
                    <option value="">-- Lintas Prodi (Admin) --</option>
                    {prodis.map(p => <option key={p.id} value={p.id}>{p.kode} - {p.nama_prodi}</option>)}
                  </select>
                </div>

                <div className="md:col-span-2">
                  <label className="block font-bold text-slate-700 mb-1">Nama Lengkap & Gelar</label>
                  <input type="text" value={namaLengkap} onChange={e => setNamaLengkap(e.target.value)} required className="w-full p-2.5 border rounded-xl" placeholder="Nama Lengkap..." />
                </div>

                <div className="md:col-span-2">
                  <button type="submit" className="w-full py-3 bg-emerald-800 text-white font-bold rounded-xl shadow-md cursor-pointer">
                    Buat Akun Pengguna Baru
                  </button>
                </div>
              </form>
            </div>

            {/* Users Table */}
            <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
              <div className="p-4 border-b bg-slate-50/50">
                <h4 className="font-extrabold text-slate-800 text-xs">Daftar Akun Pengguna Terdaftar</h4>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="bg-slate-100/70 border-b text-[11px] font-bold text-slate-600 uppercase">
                      <th className="py-3 px-4">Username</th>
                      <th className="py-3 px-4">Nama Lengkap</th>
                      <th className="py-3 px-4">Role</th>
                      <th className="py-3 px-4">Scope Prodi</th>
                      <th className="py-3 px-4 text-center">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y">
                    {usersList.map(u => (
                      <tr key={u.id} className="hover:bg-slate-50">
                        <td className="py-3 px-4 font-mono font-bold text-slate-700">{u.username}</td>
                        <td className="py-3 px-4 font-bold text-slate-900">{u.nama_lengkap}</td>
                        <td className="py-3 px-4"><span className="bg-slate-100 text-slate-800 font-bold px-2 py-0.5 rounded text-[10px]">{u.role}</span></td>
                        <td className="py-3 px-4 text-slate-600">{u.program_studi?.nama_prodi || 'Semua Prodi'}</td>
                        <td className="py-3 px-4 text-center">
                          <button
                            onClick={() => handleToggleActive(u.id)}
                            className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold cursor-pointer ${u.is_active ? 'bg-emerald-100 text-emerald-800' : 'bg-rose-100 text-rose-800'}`}
                          >
                            {u.is_active ? 'Aktif' : 'Nonaktif'}
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
