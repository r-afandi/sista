import React, { useState, useEffect } from 'react';
import { 
  ArrowLeft, 
  UserCheck, 
  Users, 
  BookOpen, 
  CheckCircle2, 
  Award, 
  GraduationCap, 
  Search, 
  Eye,
  FileCheck
} from 'lucide-react';
import api from '../api';
import ActionMenu from '../components/ActionMenu';

export default function DosenDetailView({ dosenId, onBack, onViewMahasiswaDetail, user }) {
  const [dosenData, setDosenData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  useEffect(() => {
    if (dosenId) {
      fetchDosenDetail();
    }
  }, [dosenId]);

  const fetchDosenDetail = async () => {
    setLoading(true);
    try {
      const res = await api.get(`/dosen/${dosenId}/mahasiswa`);
      if (res.data.success) {
        setDosenData(res.data.data);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="bg-white p-16 rounded-2xl border text-center text-slate-400 font-medium text-sm animate-pulse">
        Memuat rincian data dosen & mahasiswa bimbingan...
      </div>
    );
  }

  if (!dosenData || !dosenData.dosen) {
    return (
      <div className="bg-white p-12 rounded-2xl border text-center space-y-4">
        <div className="text-rose-500 font-bold text-base">Data dosen tidak ditemukan.</div>
        <button onClick={onBack} className="px-4 py-2 bg-slate-100 text-slate-700 font-bold text-xs rounded-xl">
          &larr; Kembali ke Daftar Dosen
        </button>
      </div>
    );
  }

  const { dosen, mahasiswa } = dosenData;

  // Analytics calculations
  const totalMhs = mahasiswa.length;
  const tahapAwal = mahasiswa.filter(m => m.step_tahap <= 3).length;
  const tahapSempro = mahasiswa.filter(m => m.step_tahap === 4 || m.step_tahap === 5).length;
  const tahapSidang = mahasiswa.filter(m => m.step_tahap >= 6).length;
  const totalAccLogbooks = mahasiswa.reduce((acc, m) => acc + (m.total_logbook_acc || 0), 0);

  const filteredMahasiswa = mahasiswa.filter(m => 
    m.nama_lengkap.toLowerCase().includes(search.toLowerCase()) ||
    m.nim.toLowerCase().includes(search.toLowerCase()) ||
    (m.judul_skripsi && m.judul_skripsi.toLowerCase().includes(search.toLowerCase()))
  );

  return (
    <div className="space-y-6">
      {/* Header Bar */}
      <div className="flex items-center justify-between bg-white p-4 rounded-2xl border border-slate-200 shadow-xs">
        <button
          onClick={onBack}
          className="flex items-center gap-2 px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold rounded-xl transition-colors cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          Kembali ke Daftar Dosen
        </button>
        <div className="text-xs text-slate-400 font-bold uppercase tracking-wider">
          Rincian Profil & Analisis Beban Bimbingan
        </div>
      </div>

      {/* Main Profile Banner */}
      <div className="bg-emerald-950 text-white p-6 rounded-2xl shadow-xl flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
        <div className="flex items-center gap-4">
          <div className="w-14 h-14 rounded-2xl bg-emerald-800 flex items-center justify-center text-emerald-200 font-bold text-2xl border border-emerald-600">
            <UserCheck className="w-8 h-8" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="font-mono text-emerald-300 font-extrabold text-sm">NIP: {dosen.nip}</span>
            </div>
            <h1 className="text-2xl font-black text-white mt-0.5">{dosen.nama_gelar}</h1>
            <p className="text-xs text-emerald-200 mt-1 font-medium">
              Dosen Pembimbing Tugas Akhir / Skripsi — FUADAH UIN Salatiga
            </p>
          </div>
        </div>

        <div className="bg-emerald-900/90 border border-emerald-700/80 p-4 rounded-2xl text-right flex flex-col justify-center min-w-[200px]">
          <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-400">Beban Bimbingan Aktif</span>
          <span className="text-2xl font-black text-white">{totalMhs} Mahasiswa</span>
          <span className="text-xs text-emerald-200 font-semibold mt-0.5">{totalAccLogbooks} Logbook Disetujui</span>
        </div>
      </div>

      {/* Workload Analytics Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center font-bold">
            <Users className="w-6 h-6" />
          </div>
          <div>
            <div className="text-2xl font-black text-slate-800">{totalMhs}</div>
            <div className="text-xs font-bold text-slate-500 uppercase tracking-tight">Total Bimbingan</div>
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center font-bold">
            <BookOpen className="w-6 h-6" />
          </div>
          <div>
            <div className="text-2xl font-black text-slate-800">{tahapAwal}</div>
            <div className="text-xs font-bold text-slate-500 uppercase tracking-tight">Tahap Proposal (1-3)</div>
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-purple-50 text-purple-600 flex items-center justify-center font-bold">
            <FileCheck className="w-6 h-6" />
          </div>
          <div>
            <div className="text-2xl font-black text-slate-800">{tahapSempro}</div>
            <div className="text-xs font-bold text-slate-500 uppercase tracking-tight">Sempro & Skripsi (4-5)</div>
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center font-bold">
            <Award className="w-6 h-6" />
          </div>
          <div>
            <div className="text-2xl font-black text-slate-800">{tahapSidang}</div>
            <div className="text-xs font-bold text-slate-500 uppercase tracking-tight">Sidang & Yudisium (6-8)</div>
          </div>
        </div>
      </div>

      {/* Supervised Students Table Section */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
        <div className="p-5 border-b border-slate-100 flex flex-col md:flex-row justify-between items-stretch md:items-center gap-4 bg-slate-50/50">
          <div>
            <h3 className="font-extrabold text-slate-800 text-base">Daftar Mahasiswa Bimbingan</h3>
            <p className="text-xs text-slate-500 mt-0.5">Pemantauan progres alur 8 tahap & frekuensi logbook bimbingan mahasiswa</p>
          </div>

          <div className="relative md:w-64">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
            <input
              type="text"
              placeholder="Cari NIM, Nama, Judul..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-9 pr-4 py-2 bg-white border border-slate-200 rounded-xl text-xs font-medium outline-none"
            />
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-slate-100/70 border-b border-slate-200 text-[11px] font-bold text-slate-600 uppercase tracking-wider">
                <th className="py-3.5 px-4">NIM</th>
                <th className="py-3.5 px-4">Nama Mahasiswa</th>
                <th className="py-3.5 px-4">Program Studi</th>
                <th className="py-3.5 px-4">Tahap Status</th>
                <th className="py-3.5 px-4 text-center">Bimbingan ACC</th>
                <th className="py-3.5 px-4 text-center">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredMahasiswa.length === 0 ? (
                <tr>
                  <td colSpan="6" className="text-center py-12 text-slate-400 font-medium">
                    Tidak ada mahasiswa bimbingan ditemukan.
                  </td>
                </tr>
              ) : (
                filteredMahasiswa.map((m) => (
                  <tr key={m.id} className="hover:bg-slate-50 transition-colors">
                    <td className="py-3.5 px-4 font-mono font-bold text-slate-800">{m.nim}</td>
                    <td className="py-3.5 px-4 font-bold text-slate-900">
                      {m.nama_lengkap}
                      <div className="text-[11px] text-slate-400 font-normal truncate max-w-xs">{m.judul_skripsi}</div>
                    </td>
                    <td className="py-3.5 px-4 text-slate-600 font-medium">{m.nama_prodi}</td>
                    <td className="py-3.5 px-4 font-semibold text-slate-800 text-xs">
                      Tahap {m.step_tahap}: {m.status_detail}
                    </td>
                    <td className="py-3.5 px-4 text-center font-bold">
                      <span className={`px-2.5 py-1 rounded-full text-[11px] border ${
                        m.total_logbook_acc >= 8 
                          ? 'bg-emerald-50 text-emerald-800 border-emerald-200' 
                          : 'bg-amber-50 text-amber-800 border-amber-200'
                      }`}>
                        {m.total_logbook_acc}x ACC
                      </span>
                    </td>
                    <td className="py-3.5 px-4 text-center">
                      <ActionMenu
                        onDetail={() => onViewMahasiswaDetail(m.id)}
                      />
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
