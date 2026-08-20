import React, { useState, useEffect } from 'react';
import { UserPlus, Search, Edit3, Eye, ChevronLeft, ChevronRight, Wand2 } from 'lucide-react';
import api from '../api';
import Modal from '../components/Modal';
import ActionMenu from '../components/ActionMenu';

export default function MahasiswaView({ onViewMahasiswaDetail, user }) {
  const [mahasiswas, setMahasiswas] = useState([]);
  const [prodis, setProdis] = useState([]);
  const [dosens, setDosens] = useState([]);
  const [selectedProdi, setSelectedProdi] = useState('ALL');
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState({ total: 0, total_pages: 1 });
  const [loading, setLoading] = useState(true);

  // Modals
  const [showAddModal, setShowAddModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [selectedMhsEdit, setSelectedMhsEdit] = useState(null);

  // Form states
  const [nim, setNim] = useState('');
  const [namaLengkap, setNamaLengkap] = useState('');
  const [prodiId, setProdiId] = useState('');
  const [pembimbingId, setPembimbingId] = useState('');
  const [judulSkripsi, setJudulSkripsi] = useState('');
  const [formMsg, setFormMsg] = useState(null);

  useEffect(() => {
    fetchInitialData();
  }, []);

  useEffect(() => {
    fetchMahasiswas();
  }, [selectedProdi, search, page]);

  const fetchInitialData = async () => {
    try {
      const [pRes, dRes] = await Promise.all([api.get('/prodi'), api.get('/dosen?per_page=100')]);
      if (pRes.data.success) {
        setProdis(pRes.data.data);
        if (pRes.data.data.length > 0) setProdiId(pRes.data.data[0].id);
      }
      if (dRes.data.success) setDosens(dRes.data.data);
    } catch (e) { console.error(e); }
  };

  const fetchMahasiswas = async () => {
    setLoading(true);
    try {
      const res = await api.get('/mahasiswa', { params: { prodi_id: selectedProdi, search, page } });
      if (res.data.success) {
        setMahasiswas(res.data.data);
        setPagination(res.data.pagination);
      }
    } catch (e) { console.error(e); }
    finally { setLoading(false); }
  };

  const handleGenerateNim = async () => {
    if (!prodiId) return;
    try {
      const res = await api.post('/mahasiswa/generate-nim', { prodi_id: prodiId });
      if (res.data.success) {
        setNim(res.data.data.suggested_nim);
      }
    } catch (e) { console.error(e); }
  };

  const handleAddMahasiswa = async (e) => {
    e.preventDefault();
    setFormMsg(null);
    try {
      const res = await api.post('/mahasiswa', {
        nim,
        nama_lengkap: namaLengkap,
        prodi_id: prodiId,
        pembimbing_id: pembimbingId || null,
        judul_skripsi: judulSkripsi,
      });
      if (res.data.success) {
        setFormMsg({ type: 'success', text: 'Mahasiswa berhasil ditambahkan!' });
        setNim(''); setNamaLengkap(''); setJudulSkripsi('');
        fetchMahasiswas();
        setTimeout(() => setShowAddModal(false), 1200);
      }
    } catch (err) {
      setFormMsg({ type: 'error', text: err.response?.data?.message || 'Gagal menambahkan mahasiswa.' });
    }
  };

  const openEditModal = (mhs) => {
    setSelectedMhsEdit(mhs);
    setNim(mhs.nim);
    setNamaLengkap(mhs.nama_lengkap);
    setProdiId(mhs.prodi_id);
    setPembimbingId(mhs.pembimbing_id || '');
    setJudulSkripsi(mhs.judul_skripsi || '');
    setFormMsg(null);
    setShowEditModal(true);
  };

  const handleEditMahasiswa = async (e) => {
    e.preventDefault();
    if (!selectedMhsEdit) return;
    setFormMsg(null);
    try {
      const res = await api.put(`/mahasiswa/${selectedMhsEdit.id}`, {
        nim,
        nama_lengkap: namaLengkap,
        prodi_id: prodiId,
        pembimbing_id: pembimbingId || null,
        judul_skripsi: judulSkripsi,
      });
      if (res.data.success) {
        setFormMsg({ type: 'success', text: 'Data mahasiswa berhasil diperbarui!' });
        fetchMahasiswas();
        setTimeout(() => setShowEditModal(false), 1200);
      }
    } catch (err) {
      setFormMsg({ type: 'error', text: err.response?.data?.message || 'Gagal memperbarui mahasiswa.' });
    }
  };
  const handleDeleteMahasiswa = async (mhs) => {
    if (!window.confirm(`Apakah Anda yakin ingin menghapus data mahasiswa ${mhs.nama_lengkap} (${mhs.nim})?`)) return;
    try {
      const res = await api.delete(`/mahasiswa/${mhs.id}`);
      if (res.data.success) {
        fetchMahasiswas();
      }
    } catch (err) {
      alert(err.response?.data?.message || 'Gagal menghapus data mahasiswa.');
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 bg-white p-6 rounded-2xl border border-slate-200 shadow-xs">
        <div>
          <h2 className="text-xl font-black text-slate-800 tracking-tight">Daftar & Manajemen Mahasiswa</h2>
          <p className="text-xs text-slate-500 mt-1">Plotting Dosen Pembimbing, Monitoring 8 Tahap Skripsi Otomatis & Logbook Digital</p>
        </div>

        <button
          onClick={() => { setFormMsg(null); setShowAddModal(true); }}
          className="flex items-center gap-2 px-4 py-2 bg-emerald-800 hover:bg-emerald-900 text-white text-xs font-bold rounded-xl shadow-md transition-all cursor-pointer"
        >
          <UserPlus className="w-3.5 h-3.5" />
          Input Mahasiswa Baru
        </button>
      </div>

      {/* Table Section */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
        <div className="p-4 border-b border-slate-100 flex flex-col md:flex-row justify-between items-stretch md:items-center gap-4 bg-slate-50/50">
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

          <div className="relative md:w-64">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
            <input
              type="text"
              placeholder="Cari NIM, Nama, Judul..."
              value={search}
              onChange={(e) => { setSearch(e.target.value); setPage(1); }}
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
                <th className="py-3.5 px-4">Dosen Pembimbing</th>
                <th className="py-3.5 px-4 text-center">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {loading ? (
                <tr><td colSpan="5" className="text-center py-10 text-slate-400">Memuat data mahasiswa...</td></tr>
              ) : mahasiswas.length === 0 ? (
                <tr><td colSpan="5" className="text-center py-10 text-slate-400">Belum ada data mahasiswa.</td></tr>
              ) : (
                mahasiswas.map(m => (
                  <tr key={m.id} className="hover:bg-slate-50">
                    <td className="py-3.5 px-4 font-mono font-bold text-slate-800">{m.nim}</td>
                    <td className="py-3.5 px-4 font-bold text-slate-900">
                      {m.nama_lengkap}
                      <div className="text-[11px] text-slate-400 font-normal truncate max-w-xs">{m.judul_skripsi}</div>
                    </td>
                    <td className="py-3.5 px-4 text-slate-600 font-medium">{m.nama_prodi}</td>
                    <td className="py-3.5 px-4 font-medium text-slate-700">
                      {m.dospem !== 'Belum Di-plotting' ? (
                        <span className="text-emerald-800 font-semibold">{m.dospem}</span>
                      ) : (
                        <span className="text-amber-600 italic">Belum Di-plotting</span>
                      )}
                    </td>
                    <td className="py-3.5 px-4 text-center">
                      <ActionMenu
                        onDetail={() => onViewMahasiswaDetail(m.id)}
                        onEdit={() => openEditModal(m)}
                        onDelete={() => handleDeleteMahasiswa(m)}
                      />
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        <div className="p-4 border-t border-slate-100 flex justify-between items-center text-xs text-slate-500">
          <div>Total <span className="font-bold text-slate-800">{pagination.total}</span> Mahasiswa</div>
          <div className="flex items-center gap-2">
            <button disabled={page <= 1} onClick={() => setPage(p => p - 1)} className="p-1.5 border rounded-lg disabled:opacity-40 cursor-pointer"><ChevronLeft className="w-4 h-4" /></button>
            <span>Hal {page} / {pagination.total_pages}</span>
            <button disabled={page >= pagination.total_pages} onClick={() => setPage(p => p + 1)} className="p-1.5 border rounded-lg disabled:opacity-40 cursor-pointer"><ChevronRight className="w-4 h-4" /></button>
          </div>
        </div>
      </div>

      {/* Add Modal */}
      <Modal isOpen={showAddModal} onClose={() => setShowAddModal(false)} title="Input Mahasiswa Baru">
        {formMsg && <div className={`p-3 rounded-xl mb-4 text-xs font-bold ${formMsg.type === 'success' ? 'bg-emerald-100 text-emerald-800' : 'bg-rose-100 text-rose-800'}`}>{formMsg.text}</div>}
        <form onSubmit={handleAddMahasiswa} className="space-y-4 text-xs">
          <div>
            <label className="block font-bold text-slate-700 mb-1">Program Studi</label>
            <select value={prodiId} onChange={e => setProdiId(e.target.value)} className="w-full p-2.5 border rounded-xl font-medium">
              {prodis.map(p => <option key={p.id} value={p.id}>{p.kode} - {p.nama_prodi}</option>)}
            </select>
          </div>

          <div>
            <div className="flex justify-between items-center mb-1">
              <label className="block font-bold text-slate-700">NIM Mahasiswa</label>
              <button type="button" onClick={handleGenerateNim} className="flex items-center gap-1 text-[11px] font-bold text-emerald-700 hover:text-emerald-800 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
                <Wand2 className="w-3 h-3" /> Auto Generate NIM
              </button>
            </div>
            <input type="text" value={nim} onChange={e => setNim(e.target.value)} required className="w-full p-2.5 border rounded-xl font-mono font-bold" placeholder="53050221001" />
          </div>

          <div>
            <label className="block font-bold text-slate-700 mb-1">Nama Lengkap</label>
            <input type="text" value={namaLengkap} onChange={e => setNamaLengkap(e.target.value)} required className="w-full p-2.5 border rounded-xl" placeholder="Nama Mahasiswa" />
          </div>

          <div>
            <label className="block font-bold text-slate-700 mb-1">Dosen Pembimbing Utama (Plotting)</label>
            <select value={pembimbingId} onChange={e => setPembimbingId(e.target.value)} className="w-full p-2.5 border rounded-xl font-medium">
              <option value="">-- Pilih Dosen Pembimbing --</option>
              {dosens.map(d => <option key={d.id} value={d.id}>{d.nama_gelar} ({d.nip})</option>)}
            </select>
          </div>

          <div>
            <label className="block font-bold text-slate-700 mb-1">Judul Skripsi / Proposal</label>
            <textarea value={judulSkripsi} onChange={e => setJudulSkripsi(e.target.value)} rows="3" className="w-full p-2.5 border rounded-xl" placeholder="Judul Proposal..." />
          </div>

          <button type="submit" className="w-full py-3 bg-emerald-800 text-white font-bold rounded-xl shadow-md">Simpan Data Mahasiswa</button>
        </form>
      </Modal>

      {/* Edit Modal */}
      <Modal isOpen={showEditModal} onClose={() => setShowEditModal(false)} title={`Edit Data: ${selectedMhsEdit?.nama_lengkap || ''}`}>
        {formMsg && <div className={`p-3 rounded-xl mb-4 text-xs font-bold ${formMsg.type === 'success' ? 'bg-emerald-100 text-emerald-800' : 'bg-rose-100 text-rose-800'}`}>{formMsg.text}</div>}
        <form onSubmit={handleEditMahasiswa} className="space-y-4 text-xs">
          <div>
            <label className="block font-bold text-slate-700 mb-1">NIM Mahasiswa</label>
            <input type="text" value={nim} onChange={e => setNim(e.target.value)} required className="w-full p-2.5 border rounded-xl font-mono font-bold" />
          </div>

          <div>
            <label className="block font-bold text-slate-700 mb-1">Nama Lengkap</label>
            <input type="text" value={namaLengkap} onChange={e => setNamaLengkap(e.target.value)} required className="w-full p-2.5 border rounded-xl" />
          </div>

          <div>
            <label className="block font-bold text-slate-700 mb-1">Program Studi</label>
            <select value={prodiId} onChange={e => setProdiId(e.target.value)} className="w-full p-2.5 border rounded-xl font-medium">
              {prodis.map(p => <option key={p.id} value={p.id}>{p.kode} - {p.nama_prodi}</option>)}
            </select>
          </div>

          <div>
            <label className="block font-bold text-slate-700 mb-1">Plotting Dosen Pembimbing</label>
            <select value={pembimbingId} onChange={e => setPembimbingId(e.target.value)} className="w-full p-2.5 border rounded-xl font-medium">
              <option value="">-- Belum Di-plotting --</option>
              {dosens.map(d => <option key={d.id} value={d.id}>{d.nama_gelar}</option>)}
            </select>
          </div>

          <div>
            <label className="block font-bold text-slate-700 mb-1">Judul Skripsi</label>
            <textarea value={judulSkripsi} onChange={e => setJudulSkripsi(e.target.value)} rows="3" className="w-full p-2.5 border rounded-xl" />
          </div>

          <button type="submit" className="w-full py-3 bg-emerald-800 text-white font-bold rounded-xl shadow-md">Simpan Perubahan</button>
        </form>
      </Modal>
    </div>
  );
}
