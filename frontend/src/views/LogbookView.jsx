import React, { useState, useEffect } from 'react';
import { BookOpen, Plus, CheckCircle2, AlertCircle, Filter, Search, Calendar } from 'lucide-react';
import api from '../api';
import Modal from '../components/Modal';

export default function LogbookView({ user }) {
  const [logbooks, setLogbooks] = useState([]);
  const [mahasiswas, setMahasiswas] = useState([]);
  const [dosens, setDosens] = useState([]);
  const [selectedMhs, setSelectedMhs] = useState('ALL');
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState({ total: 0, total_pages: 1 });
  const [loading, setLoading] = useState(true);
  const [eligibility, setEligibility] = useState(null);

  // Form modal
  const [showAddModal, setShowAddModal] = useState(false);
  const [mahasiswaId, setMahasiswaId] = useState('');
  const [dosenId, setDosenId] = useState('');
  const [tanggal, setTanggal] = useState(new Date().toISOString().split('T')[0]);
  const [catatan, setCatatan] = useState('');
  const [status, setStatus] = useState('ACC');
  const [formMsg, setFormMsg] = useState(null);

  useEffect(() => {
    fetchMeta();
  }, []);

  useEffect(() => {
    fetchLogbooks();
  }, [selectedMhs, page]);

  useEffect(() => {
    if (selectedMhs !== 'ALL' && selectedMhs !== '') {
      fetchEligibility(selectedMhs);
    } else {
      setEligibility(null);
    }
  }, [selectedMhs]);

  const fetchMeta = async () => {
    try {
      const [mRes, dRes] = await Promise.all([api.get('/mahasiswa?per_page=100'), api.get('/dosen?per_page=100')]);
      if (mRes.data.success) {
        setMahasiswas(mRes.data.data);
        if (mRes.data.data.length > 0) setMahasiswaId(mRes.data.data[0].id);
      }
      if (dRes.data.success) {
        setDosens(dRes.data.data);
        if (dRes.data.data.length > 0) setDosenId(dRes.data.data[0].id);
      }
    } catch (e) { console.error(e); }
  };

  const fetchLogbooks = async () => {
    setLoading(true);
    try {
      const res = await api.get('/logbook', { params: { mahasiswa_id: selectedMhs, page } });
      if (res.data.success) {
        setLogbooks(res.data.data);
        setPagination(res.data.pagination);
      }
    } catch (e) { console.error(e); }
    finally { setLoading(false); }
  };

  const fetchEligibility = async (mhsId) => {
    try {
      const res = await api.get(`/logbook/check-eligibility/${mhsId}`);
      if (res.data.success) setEligibility(res.data.data);
    } catch (e) { console.error(e); }
  };

  const handleAddLogbook = async (e) => {
    e.preventDefault();
    setFormMsg(null);
    try {
      const res = await api.post('/logbook', {
        mahasiswa_id: mahasiswaId,
        dosen_id: dosenId,
        tanggal,
        catatan,
        status,
      });
      if (res.data.success) {
        setFormMsg({ type: 'success', text: 'Catatan logbook berhasil ditambahkan!' });
        setCatatan('');
        fetchLogbooks();
        if (selectedMhs !== 'ALL') fetchEligibility(selectedMhs);
        setTimeout(() => setShowAddModal(false), 1200);
      }
    } catch (err) {
      setFormMsg({ type: 'error', text: err.response?.data?.message || 'Gagal menambahkan logbook.' });
    }
  };

  const getStatusBadge = (st) => {
    switch (st) {
      case 'ACC':
        return <span className="bg-emerald-100 text-emerald-800 border border-emerald-200 text-[10px] px-2.5 py-0.5 rounded-full font-bold">✓ ACC Bimbingan</span>;
      case 'REVISI':
        return <span className="bg-amber-100 text-amber-800 border border-amber-200 text-[10px] px-2.5 py-0.5 rounded-full font-bold">✏ Perlu Revisi</span>;
      default:
        return <span className="bg-blue-100 text-blue-800 border border-blue-200 text-[10px] px-2.5 py-0.5 rounded-full font-bold">💬 Konsultasi Awal</span>;
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 bg-white p-6 rounded-2xl border border-slate-200 shadow-xs">
        <div>
          <h2 className="text-xl font-black text-slate-800 tracking-tight">Logbook Bimbingan Digital</h2>
          <p className="text-xs text-slate-500 mt-1">Pencatatan riwayat konsultasi skripsi & indikator kelayakan maju Sempro (minimal 8x ACC)</p>
        </div>

        <button
          onClick={() => { setFormMsg(null); setShowAddModal(true); }}
          className="flex items-center gap-2 px-4 py-2 bg-emerald-800 hover:bg-emerald-900 text-white text-xs font-bold rounded-xl shadow-md transition-all cursor-pointer"
        >
          <Plus className="w-3.5 h-3.5" />
          Tambah Catatan Logbook
        </button>
      </div>

      {/* Filter & Eligibility Indicator Card */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <div className="lg:col-span-2 bg-white p-5 rounded-2xl border border-slate-200 shadow-xs flex flex-col justify-center">
          <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">Filter Berdasarkan Mahasiswa:</label>
          <select
            value={selectedMhs}
            onChange={(e) => { setSelectedMhs(e.target.value); setPage(1); }}
            className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-800 outline-none"
          >
            <option value="ALL">Semua Mahasiswa Bimbingan</option>
            {mahasiswas.map(m => (
              <option key={m.id} value={m.id}>{m.nim} - {m.nama_lengkap}</option>
            ))}
          </select>
        </div>

        {/* Eligibility Indicator */}
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs flex items-center gap-4">
          {eligibility ? (
            eligibility.is_layak ? (
              <>
                <div className="w-12 h-12 rounded-2xl bg-emerald-100 text-emerald-700 flex items-center justify-center font-bold">
                  <CheckCircle2 className="w-7 h-7" />
                </div>
                <div>
                  <div className="text-xs font-bold text-emerald-800 uppercase tracking-wider">Status Kelayakan Ujian</div>
                  <div className="text-sm font-black text-slate-900">{eligibility.total_acc}x ACC (Syarat Min. 8x Terpenuhi)</div>
                  <div className="text-[11px] text-emerald-700 font-medium">Mahasiswa Berhak Mendaftar Sempro</div>
                </div>
              </>
            ) : (
              <>
                <div className="w-12 h-12 rounded-2xl bg-amber-100 text-amber-700 flex items-center justify-center font-bold">
                  <AlertCircle className="w-7 h-7" />
                </div>
                <div>
                  <div className="text-xs font-bold text-amber-800 uppercase tracking-wider">Belum Memenuhi Syarat</div>
                  <div className="text-sm font-black text-slate-900">{eligibility.total_acc}x / 8x ACC Minimal</div>
                  <div className="text-[11px] text-slate-500 font-medium">Butuh {8 - eligibility.total_acc}x bimbingan lagi</div>
                </div>
              </>
            )
          ) : (
            <div className="text-xs text-slate-400 font-medium italic">Pilih mahasiswa tertentu untuk melihat indikator kelayakan.</div>
          )}
        </div>
      </div>

      {/* Logbook Timeline Table */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
        <div className="p-4 border-b border-slate-100 bg-slate-50/50">
          <h3 className="font-extrabold text-slate-800 text-sm">Riwayat Catatan Consultation Logbook</h3>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-slate-100/70 border-b border-slate-200 text-[11px] font-bold text-slate-600 uppercase tracking-wider">
                <th className="py-3.5 px-4">Tanggal</th>
                <th className="py-3.5 px-4">Mahasiswa</th>
                <th className="py-3.5 px-4">Dosen Pembimbing</th>
                <th className="py-3.5 px-4">Materi / Catatan Bimbingan</th>
                <th className="py-3.5 px-4 text-center">Status ACC</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {loading ? (
                <tr><td colSpan="5" className="text-center py-10 text-slate-400">Memuat data logbook...</td></tr>
              ) : logbooks.length === 0 ? (
                <tr><td colSpan="5" className="text-center py-10 text-slate-400">Belum ada catatan logbook.</td></tr>
              ) : (
                logbooks.map(log => (
                  <tr key={log.id} className="hover:bg-slate-50">
                    <td className="py-3.5 px-4 font-mono font-bold text-slate-700">{log.tanggal}</td>
                    <td className="py-3.5 px-4 font-bold text-slate-900">
                      <div>{log.mahasiswa?.nama_lengkap}</div>
                      <div className="text-[11px] text-slate-400 font-normal">{log.mahasiswa?.nim}</div>
                    </td>
                    <td className="py-3.5 px-4 font-medium text-slate-700">{log.dosen?.nama_gelar}</td>
                    <td className="py-3.5 px-4 text-slate-700 max-w-md">{log.catatan}</td>
                    <td className="py-3.5 px-4 text-center">{getStatusBadge(log.status)}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add Logbook Modal */}
      <Modal isOpen={showAddModal} onClose={() => setShowAddModal(false)} title="Tambah Catatan Logbook Bimbingan">
        {formMsg && <div className={`p-3 rounded-xl mb-4 text-xs font-bold ${formMsg.type === 'success' ? 'bg-emerald-100 text-emerald-800' : 'bg-rose-100 text-rose-800'}`}>{formMsg.text}</div>}
        <form onSubmit={handleAddLogbook} className="space-y-4 text-xs">
          <div>
            <label className="block font-bold text-slate-700 mb-1">Pilih Mahasiswa</label>
            <select value={mahasiswaId} onChange={e => setMahasiswaId(e.target.value)} className="w-full p-2.5 border rounded-xl font-medium">
              {mahasiswas.map(m => <option key={m.id} value={m.id}>{m.nim} - {m.nama_lengkap}</option>)}
            </select>
          </div>

          <div>
            <label className="block font-bold text-slate-700 mb-1">Dosen Pembimbing</label>
            <select value={dosenId} onChange={e => setDosenId(e.target.value)} className="w-full p-2.5 border rounded-xl font-medium">
              {dosens.map(d => <option key={d.id} value={d.id}>{d.nama_gelar}</option>)}
            </select>
          </div>

          <div>
            <label className="block font-bold text-slate-700 mb-1">Tanggal Consultation</label>
            <input type="date" value={tanggal} onChange={e => setTanggal(e.target.value)} required className="w-full p-2.5 border rounded-xl" />
          </div>

          <div>
            <label className="block font-bold text-slate-700 mb-1">Status Penilaian</label>
            <select value={status} onChange={e => setStatus(e.target.value)} className="w-full p-2.5 border rounded-xl font-bold">
              <option value="ACC">✓ ACC (Diterima)</option>
              <option value="REVISI">✏ Perlu Revisi</option>
              <option value="KONSULTASI_AWAL">💬 Konsultasi Awal</option>
            </select>
          </div>

          <div>
            <label className="block font-bold text-slate-700 mb-1">Materi & Arahan Revisi Dosen</label>
            <textarea value={catatan} onChange={e => setCatatan(e.target.value)} rows="3" required className="w-full p-2.5 border rounded-xl" placeholder="Catatan bimbingan..." />
          </div>

          <button type="submit" className="w-full py-3 bg-emerald-800 text-white font-bold rounded-xl shadow-md">Simpan Logbook</button>
        </form>
      </Modal>
    </div>
  );
}
