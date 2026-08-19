import React, { useState, useEffect } from 'react';
import { Users, FileCheck, Clock, CheckCircle2, Search, Filter, ChevronLeft, ChevronRight } from 'lucide-react';
import api from '../api';

export default function DashboardView({ user }) {
  const [stats, setStats] = useState({ total_mhs: 0, bimbingan: 0, menunggu_sidang: 0, selesai: 0 });
  const [monitoring, setMonitoring] = useState([]);
  const [prodis, setProdis] = useState([]);
  const [selectedProdi, setSelectedProdi] = useState('ALL');
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [perPage, setPerPage] = useState(10);
  const [pagination, setPagination] = useState({ total: 0, total_pages: 1 });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchProdis();
  }, []);

  useEffect(() => {
    fetchData();
  }, [selectedProdi, search, page, perPage]);

  const fetchProdis = async () => {
    try {
      const res = await api.get('/prodi');
      if (res.data.success) setProdis(res.data.data);
    } catch (e) {
      console.error(e);
    }
  };

  const fetchData = async () => {
    setLoading(true);
    try {
      const [statsRes, monRes] = await Promise.all([
        api.get('/dashboard/stats', { params: { prodi_id: selectedProdi } }),
        api.get('/dashboard/monitoring', { params: { prodi_id: selectedProdi, search, page, per_page: perPage } })
      ]);
      if (statsRes.data.success) setStats(statsRes.data.data);
      if (monRes.data.success) {
        setMonitoring(monRes.data.data);
        setPagination(monRes.data.pagination);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const getStepBadge = (step, detail) => {
    const colors = [
      'bg-slate-100 text-slate-700',
      'bg-blue-50 text-blue-700 border-blue-200',
      'bg-indigo-50 text-indigo-700 border-indigo-200',
      'bg-purple-50 text-purple-700 border-purple-200',
      'bg-amber-50 text-amber-700 border-amber-200',
      'bg-cyan-50 text-cyan-700 border-cyan-200',
      'bg-teal-50 text-teal-700 border-teal-200',
      'bg-emerald-50 text-emerald-700 border-emerald-200',
    ];
    return (
      <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold border ${colors[step - 1] || colors[0]}`}>
        <span className="w-1.5 h-1.5 rounded-full bg-current"></span>
        Tahap {step}: {detail}
      </span>
    );
  };

  return (
    <div className="space-y-6">
      {/* Top Banner */}
      <div className="bg-emerald-900 text-white rounded-2xl p-6 shadow-xl relative overflow-hidden flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h2 className="text-xl font-black tracking-tight">Selamat Datang, {user?.nama_lengkap}!</h2>
          <p className="text-emerald-200 text-xs mt-1">Dasbor Pemantauan Real-Time Tugas Akhir & Skripsi FUADAH UIN Salatiga</p>
        </div>
        <div className="bg-emerald-800/80 backdrop-blur-md px-4 py-2 rounded-xl text-xs font-medium border border-emerald-700/50">
          Cakupan Scope: <span className="font-bold text-white">{user?.program_studi || 'Semua Program Studi'}</span>
        </div>
      </div>

      {/* Quick Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center font-bold">
            <Users className="w-6 h-6" />
          </div>
          <div>
            <div className="text-2xl font-black text-slate-800">{stats.total_mhs}</div>
            <div className="text-xs font-medium text-slate-500">Total Mahasiswa TA</div>
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center font-bold">
            <FileCheck className="w-6 h-6" />
          </div>
          <div>
            <div className="text-2xl font-black text-slate-800">{stats.bimbingan}</div>
            <div className="text-xs font-medium text-slate-500">Tahap Bimbingan</div>
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center font-bold">
            <Clock className="w-6 h-6" />
          </div>
          <div>
            <div className="text-2xl font-black text-slate-800">{stats.menunggu_sidang}</div>
            <div className="text-xs font-medium text-slate-500">Menunggu Ujian</div>
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center font-bold">
            <CheckCircle2 className="w-6 h-6" />
          </div>
          <div>
            <div className="text-2xl font-black text-slate-800">{stats.selesai}</div>
            <div className="text-xs font-medium text-slate-500">Lulus / Yudisium</div>
          </div>
        </div>
      </div>

      {/* Monitoring Table Section */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
        {/* Table Controls Header */}
        <div className="p-5 border-b border-slate-100 flex flex-col md:flex-row justify-between items-stretch md:items-center gap-4 bg-slate-50/50">
          <div className="flex items-center gap-2">
            <h3 className="font-extrabold text-slate-800 text-base">Tabel Monitoring Real-Time</h3>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {/* Filter Prodi */}
            <div className="relative">
              <Filter className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
              <select
                value={selectedProdi}
                onChange={(e) => { setSelectedProdi(e.target.value); setPage(1); }}
                className="pl-9 pr-8 py-2 bg-white border border-slate-200 rounded-xl text-xs font-semibold text-slate-700 focus:ring-2 focus:ring-emerald-600 outline-none"
              >
                <option value="ALL">Semua Program Studi</option>
                {prodis.map(p => (
                  <option key={p.id} value={p.id}>{p.kode} - {p.nama_prodi}</option>
                ))}
              </select>
            </div>

            {/* Search Input */}
            <div className="relative flex-1 md:w-64">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
              <input
                type="text"
                placeholder="Cari NIM, Nama, Judul..."
                value={search}
                onChange={(e) => { setSearch(e.target.value); setPage(1); }}
                className="w-full pl-9 pr-4 py-2 bg-white border border-slate-200 rounded-xl text-xs font-medium focus:ring-2 focus:ring-emerald-600 outline-none"
              />
            </div>
          </div>
        </div>

        {/* Table Content */}
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-100/70 border-b border-slate-200 text-[11px] font-bold text-slate-600 uppercase tracking-wider">
                <th className="py-3.5 px-4">Mahasiswa</th>
                <th className="py-3.5 px-4">Prodi</th>
                <th className="py-3.5 px-4">Dosen Pembimbing</th>
                <th className="py-3.5 px-4">Judul Skripsi</th>
                <th className="py-3.5 px-4">Tahap Status</th>
                <th className="py-3.5 px-4 text-center">Bimbingan</th>
                <th className="py-3.5 px-4 text-center">Kelayakan</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-xs">
              {loading ? (
                <tr>
                  <td colSpan="7" className="text-center py-12 text-slate-400 font-medium">Memuat data monitoring...</td>
                </tr>
              ) : monitoring.length === 0 ? (
                <tr>
                  <td colSpan="7" className="text-center py-12 text-slate-400 font-medium">Tidak ada data ditemukan.</td>
                </tr>
              ) : (
                monitoring.map((item) => (
                  <tr key={item.id} className="hover:bg-slate-50/80 transition-colors">
                    <td className="py-3.5 px-4 font-semibold text-slate-800">
                      <div>{item.nama_lengkap}</div>
                      <div className="text-[11px] text-slate-400 font-normal">{item.nim}</div>
                    </td>
                    <td className="py-3.5 px-4 font-medium text-slate-600">
                      <span className="bg-slate-100 px-2 py-0.5 rounded font-mono text-[11px] font-bold text-slate-700">{item.kode_prodi}</span>
                    </td>
                    <td className="py-3.5 px-4 font-medium text-slate-700">{item.dospem}</td>
                    <td className="py-3.5 px-4 max-w-xs text-slate-600 truncate" title={item.judul_skripsi}>
                      {item.judul_skripsi}
                    </td>
                    <td className="py-3.5 px-4">{getStepBadge(item.step_tahap, item.status_detail)}</td>
                    <td className="py-3.5 px-4 text-center font-bold text-slate-800">
                      {item.frekuensi_bimbingan}x ACC
                    </td>
                    <td className="py-3.5 px-4 text-center">
                      {item.is_layak_sempro ? (
                        <span className="bg-emerald-100 text-emerald-800 border border-emerald-200 text-[10px] px-2 py-0.5 rounded-full font-bold">
                          ✓ Layak Sempro
                        </span>
                      ) : (
                        <span className="bg-slate-100 text-slate-500 border border-slate-200 text-[10px] px-2 py-0.5 rounded-full font-medium">
                          Belum Layak (&lt; 8x)
                        </span>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination Footer */}
        <div className="p-4 border-t border-slate-100 bg-slate-50/50 flex flex-col sm:flex-row justify-between items-center gap-3 text-xs text-slate-500">
          <div>
            Menampilkan <span className="font-bold text-slate-800">{monitoring.length}</span> dari <span className="font-bold text-slate-800">{pagination.total}</span> data
          </div>
          <div className="flex items-center gap-2">
            <button
              disabled={page <= 1}
              onClick={() => setPage(p => p - 1)}
              className="p-1.5 rounded-lg border border-slate-200 bg-white disabled:opacity-40 hover:bg-slate-100"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <span className="font-semibold text-slate-700">Halaman {page} dari {pagination.total_pages}</span>
            <button
              disabled={page >= pagination.total_pages}
              onClick={() => setPage(p => p + 1)}
              className="p-1.5 rounded-lg border border-slate-200 bg-white disabled:opacity-40 hover:bg-slate-100"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
