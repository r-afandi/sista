import React, { useState, useEffect } from 'react';
import { UserPlus, RefreshCw, Search, Users, ChevronLeft, ChevronRight, Check } from 'lucide-react';
import api from '../api';
import Modal from '../components/Modal';

export default function DosenView({ user }) {
  const [dosens, setDosens] = useState([]);
  const [prodis, setProdis] = useState([]);
  const [selectedProdi, setSelectedProdi] = useState('ALL');
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState({ total: 0, total_pages: 1 });
  const [loading, setLoading] = useState(true);

  // Modals
  const [showAddModal, setShowAddModal] = useState(false);
  const [showSyncModal, setShowSyncModal] = useState(false);
  const [showDetailModal, setShowDetailModal] = useState(false);
  const [selectedDosenDetail, setSelectedDosenDetail] = useState(null);

  // Form states
  const [nip, setNip] = useState('');
  const [namaGelar, setNamaGelar] = useState('');
  const [prodiId, setProdiId] = useState('');
  const [sheetUrl, setSheetUrl] = useState('');
  const [formMsg, setFormMsg] = useState(null);

  useEffect(() => {
    fetchProdis();
  }, []);

  useEffect(() => {
    fetchDosens();
  }, [selectedProdi, search, page]);

  const fetchProdis = async () => {
    try {
      const res = await api.get('/prodi');
      if (res.data.success) {
        setProdis(res.data.data);
        if (res.data.data.length > 0) setProdiId(res.data.data[0].id);
      }
    } catch (e) { console.error(e); }
  };

  const fetchDosens = async () => {
    setLoading(true);
    try {
      const res = await api.get('/dosen', { params: { prodi_id: selectedProdi, search, page } });
      if (res.data.success) {
        setDosens(res.data.data);
        setPagination(res.data.pagination);
      }
    } catch (e) { console.error(e); }
    finally { setLoading(false); }
  };

  const handleAddDosen = async (e) => {
    e.preventDefault();
    setFormMsg(null);
    try {
      const res = await api.post('/dosen', { nip, nama_gelar: namaGelar, prodi_id: prodiId });
      if (res.data.success) {
        setFormMsg({ type: 'success', text: 'Dosen berhasil ditambahkan!' });
        setNip(''); setNamaGelar('');
        fetchDosens();
        setTimeout(() => setShowAddModal(false), 1200);
      }
    } catch (err) {
      setFormMsg({ type: 'error', text: err.response?.data?.message || 'Gagal menambahkan dosen.' });
    }
  };

  const handleSyncSheets = async (e) => {
    e.preventDefault();
    setFormMsg(null);
    try {
      const res = await api.post('/dosen/sync-sheets', { sheet_csv_url: sheetUrl });
      if (res.data.success) {
        setFormMsg({ type: 'success', text: res.data.message });
        fetchDosens();
        setTimeout(() => setShowSyncModal(false), 1500);
      }
    } catch (err) {
      setFormMsg({ type: 'error', text: err.response?.data?.message || 'Gagal sync Google Sheets.' });
    }
  };

  const openDetail = async (dosenId) => {
    try {
      const res = await api.get(`/dosen/${dosenId}/mahasiswa`);
      if (res.data.success) {
        setSelectedDosenDetail(res.data.data);
        setShowDetailModal(true);
      }
    } catch (e) { console.error(e); }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 bg-white p-6 rounded-2xl border border-slate-200 shadow-xs">
        <div>
          <h2 className="text-xl font-black text-slate-800 tracking-tight">Manajemen Dosen Pembimbing</h2>
          <p className="text-xs text-slate-500 mt-1">Pengelolaan master data dosen pembimbing & sinkronisasi Google Sheets / Excel</p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={() => { setFormMsg(null); setShowSyncModal(true); }}
            className="flex items-center gap-2 px-3.5 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold rounded-xl transition-colors cursor-pointer"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            Sync GSheets CSV
          </button>
          <button
            onClick={() => { setFormMsg(null); setShowAddModal(true); }}
            className="flex items-center gap-2 px-4 py-2 bg-emerald-800 hover:bg-emerald-900 text-white text-xs font-bold rounded-xl shadow-md transition-all cursor-pointer"
          >
            <UserPlus className="w-3.5 h-3.5" />
            Tambah Dosen Manual
          </button>
        </div>
      </div>

      {/* Table Section */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
        {/* Controls */}
        <div className="p-4 border-b border-slate-100 flex flex-col md:flex-row justify-between items-stretch md:items-center gap-4 bg-slate-50/50">
          <div className="flex items-center gap-3">
            <select
              value={selectedProdi}
              onChange={(e) => { setSelectedProdi(e.target.value); setPage(1); }}
              className="px-3 py-2 bg-white border border-slate-200 rounded-xl text-xs font-semibold text-slate-700 outline-none"
            >
              <option value="ALL">Semua Program Studi</option>
              {prodis.map(p => (
                <option key={p.id} value={p.id}>{p.kode} - {p.nama_prodi}</option>
              ))}
            </select>
          </div>

          <div className="relative md:w-64">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
            <input
              type="text"
              placeholder="Cari NIP atau Nama..."
              value={search}
              onChange={(e) => { setSearch(e.target.value); setPage(1); }}
              className="w-full pl-9 pr-4 py-2 bg-white border border-slate-200 rounded-xl text-xs font-medium outline-none"
            />
          </div>
        </div>

        {/* Table */}
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-slate-100/70 border-b border-slate-200 text-[11px] font-bold text-slate-600 uppercase tracking-wider">
                <th className="py-3.5 px-4">NIP / NIDN</th>
                <th className="py-3.5 px-4">Nama Dosen & Gelar</th>
                <th className="py-3.5 px-4">Program Studi</th>
                <th className="py-3.5 px-4 text-center">Beban Bimbingan</th>
                <th className="py-3.5 px-4 text-center">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {loading ? (
                <tr><td colSpan="5" className="text-center py-10 text-slate-400">Memuat data dosen...</td></tr>
              ) : dosens.length === 0 ? (
                <tr><td colSpan="5" className="text-center py-10 text-slate-400">Belum ada data dosen.</td></tr>
              ) : (
                dosens.map(d => (
                  <tr key={d.id} className="hover:bg-slate-50">
                    <td className="py-3.5 px-4 font-mono font-bold text-slate-700">{d.nip}</td>
                    <td className="py-3.5 px-4 font-bold text-slate-900">{d.nama_gelar}</td>
                    <td className="py-3.5 px-4 text-slate-600 font-medium">{d.nama_prodi}</td>
                    <td className="py-3.5 px-4 text-center font-bold text-emerald-800">
                      <span className="bg-emerald-50 px-2.5 py-1 rounded-full border border-emerald-200">
                        {d.jumlah_bimbingan} Mahasiswa
                      </span>
                    </td>
                    <td className="py-3.5 px-4 text-center">
                      <button
                        onClick={() => openDetail(d.id)}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-blue-50 text-blue-700 hover:bg-blue-100 font-bold rounded-lg border border-blue-200 transition-colors cursor-pointer"
                      >
                        <Users className="w-3.5 h-3.5" />
                        Daftar Bimbingan
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        <div className="p-4 border-t border-slate-100 flex justify-between items-center text-xs text-slate-500">
          <div>Total <span className="font-bold text-slate-800">{pagination.total}</span> Dosen</div>
          <div className="flex items-center gap-2">
            <button disabled={page <= 1} onClick={() => setPage(p => p - 1)} className="p-1.5 border rounded-lg disabled:opacity-40"><ChevronLeft className="w-4 h-4" /></button>
            <span>Hal {page} / {pagination.total_pages}</span>
            <button disabled={page >= pagination.total_pages} onClick={() => setPage(p => p + 1)} className="p-1.5 border rounded-lg disabled:opacity-40"><ChevronRight className="w-4 h-4" /></button>
          </div>
        </div>
      </div>

      {/* Add Dosen Modal */}
      <Modal isOpen={showAddModal} onClose={() => setShowAddModal(false)} title="Tambah Dosen Manual">
        {formMsg && (
          <div className={`p-3 rounded-xl mb-4 text-xs font-bold ${formMsg.type === 'success' ? 'bg-emerald-100 text-emerald-800' : 'bg-rose-100 text-rose-800'}`}>
            {formMsg.text}
          </div>
        )}
        <form onSubmit={handleAddDosen} className="space-y-4 text-xs">
          <div>
            <label className="block font-bold text-slate-700 mb-1">NIP / NIDN</label>
            <input type="text" value={nip} onChange={e => setNip(e.target.value)} required className="w-full p-2.5 border rounded-xl" placeholder="Contoh: 198001012005011001" />
          </div>
          <div>
            <label className="block font-bold text-slate-700 mb-1">Nama Lengkap & Gelar</label>
            <input type="text" value={namaGelar} onChange={e => setNamaGelar(e.target.value)} required className="w-full p-2.5 border rounded-xl" placeholder="Contoh: Dr. H. Ahmad, M.Ag" />
          </div>
          <div>
            <label className="block font-bold text-slate-700 mb-1">Program Studi</label>
            <select value={prodiId} onChange={e => setProdiId(e.target.value)} className="w-full p-2.5 border rounded-xl font-medium">
              {prodis.map(p => <option key={p.id} value={p.id}>{p.nama_prodi}</option>)}
            </select>
          </div>
          <button type="submit" className="w-full py-3 bg-emerald-800 text-white font-bold rounded-xl shadow-md">Simpan Data Dosen</button>
        </form>
      </Modal>

      {/* Sync GSheets Modal */}
      <Modal isOpen={showSyncModal} onClose={() => setShowSyncModal(false)} title="Sync Google Sheets CSV Live">
        {formMsg && (
          <div className={`p-3 rounded-xl mb-4 text-xs font-bold ${formMsg.type === 'success' ? 'bg-emerald-100 text-emerald-800' : 'bg-rose-100 text-rose-800'}`}>
            {formMsg.text}
          </div>
        )}
        <form onSubmit={handleSyncSheets} className="space-y-4 text-xs">
          <p className="text-slate-500">Masukkan URL CSV yang dipublikasikan dari Google Sheets (File &gt; Share &gt; Publish to Web &gt; Select CSV format).</p>
          <div>
            <label className="block font-bold text-slate-700 mb-1">Google Sheets CSV URL</label>
            <input type="url" value={sheetUrl} onChange={e => setSheetUrl(e.target.value)} required className="w-full p-2.5 border rounded-xl font-mono" placeholder="https://docs.google.com/spreadsheets/d/.../pub?output=csv" />
          </div>
          <button type="submit" className="w-full py-3 bg-blue-600 text-white font-bold rounded-xl shadow-md">Mulai Impor / Sync CSV</button>
        </form>
      </Modal>

      {/* Detail Mahasiswa Bimbingan Modal */}
      <Modal isOpen={showDetailModal} onClose={() => setShowDetailModal(false)} title={`Mahasiswa Bimbingan: ${selectedDosenDetail?.dosen?.nama_gelar || ''}`} maxWidth="max-w-3xl">
        <div className="space-y-3 text-xs">
          {selectedDosenDetail?.mahasiswa?.length === 0 ? (
            <p className="text-slate-400 py-6 text-center">Dosen ini belum memiliki mahasiswa bimbingan.</p>
          ) : (
            <div className="divide-y border rounded-xl overflow-hidden">
              {selectedDosenDetail?.mahasiswa?.map(m => (
                <div key={m.id} className="p-3 bg-white flex justify-between items-center hover:bg-slate-50">
                  <div>
                    <div className="font-bold text-slate-900">{m.nama_lengkap} <span className="font-mono text-slate-400">({m.nim})</span></div>
                    <div className="text-[11px] text-slate-500 italic mt-0.5 max-w-md truncate">{m.judul_skripsi}</div>
                  </div>
                  <div className="text-right">
                    <span className="bg-emerald-50 text-emerald-800 font-bold px-2 py-0.5 rounded border border-emerald-200">{m.total_logbook_acc}x ACC Logbook</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </Modal>
    </div>
  );
}
