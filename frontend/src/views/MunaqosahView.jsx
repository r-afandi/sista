import React, { useState, useEffect } from 'react';
import { Award, Plus, CheckCircle2, Clock, Star, Edit3 } from 'lucide-react';
import api from '../api';
import Modal from '../components/Modal';

export default function MunaqosahView({ user }) {
  const [sidangs, setSidangs] = useState([]);
  const [mahasiswas, setMahasiswas] = useState([]);
  const [dosens, setDosens] = useState([]);
  const [loading, setLoading] = useState(true);

  // Modals
  const [showScheduleModal, setShowScheduleModal] = useState(false);
  const [showNilaiModal, setShowNilaiModal] = useState(false);
  const [showRevisiModal, setShowRevisiModal] = useState(false);

  const [selectedSidang, setSelectedSidang] = useState(null);
  const [selectedRevisi, setSelectedRevisi] = useState(null);

  // Form states
  const [mahasiswaId, setMahasiswaId] = useState('');
  const [tanggal, setTanggal] = useState(new Date().toISOString().split('T')[0]);
  const [jamRuang, setJamRuang] = useState('13:00 WIB / Ruang Munaqosyah Utama');
  const [ketuaId, setKetuaId] = useState('');
  const [sekretarisId, setSekretarisId] = useState('');
  const [penguji1Id, setPenguji1Id] = useState('');
  const [penguji2Id, setPenguji2Id] = useState('');
  const [formMsg, setFormMsg] = useState(null);

  // Nilai form
  const [nilaiAngka, setNilaiAngka] = useState('85.00');
  const [nilaiHuruf, setNilaiHuruf] = useState('A');

  // Revisi form
  const [catatanRevisi, setCatatanRevisi] = useState('');
  const [statusRevisi, setStatusRevisi] = useState('PENDING');
  const [deadlineRevisi, setDeadlineRevisi] = useState('');

  useEffect(() => {
    fetchMeta();
    fetchSidangs();
  }, []);

  const fetchMeta = async () => {
    try {
      const [mRes, dRes] = await Promise.all([api.get('/mahasiswa?per_page=100'), api.get('/dosen?per_page=100')]);
      if (mRes.data.success) {
        setMahasiswas(mRes.data.data);
        if (mRes.data.data.length > 0) setMahasiswaId(mRes.data.data[0].id);
      }
      if (dRes.data.success && dRes.data.data.length >= 4) {
        const dList = dRes.data.data;
        setDosens(dList);
        setKetuaId(dList[0].id);
        setSekretarisId(dList[1].id);
        setPenguji1Id(dList[2].id);
        setPenguji2Id(dList[3].id);
      }
    } catch (e) { console.error(e); }
  };

  const fetchSidangs = async () => {
    setLoading(true);
    try {
      const res = await api.get('/sidang-munaqosah');
      if (res.data.success) setSidangs(res.data.data);
    } catch (e) { console.error(e); }
    finally { setLoading(false); }
  };

  const handleScheduleMunaqosah = async (e) => {
    e.preventDefault();
    setFormMsg(null);
    try {
      const res = await api.post('/sidang-munaqosah', {
        mahasiswa_id: mahasiswaId,
        tanggal,
        jam_ruang: jamRuang,
        ketua_id: ketuaId,
        sekretaris_id: sekretarisId,
        penguji1_id: penguji1Id,
        penguji2_id: penguji2Id,
      });
      if (res.data.success) {
        setFormMsg({ type: 'success', text: 'Jadwal Sidang Munaqosah berhasil dibuat!' });
        fetchSidangs();
        setTimeout(() => setShowScheduleModal(false), 1200);
      }
    } catch (err) {
      setFormMsg({ type: 'error', text: err.response?.data?.message || 'Gagal menjadwalkan Munaqosah.' });
    }
  };

  const openNilaiModal = (sdg) => {
    setSelectedSidang(sdg);
    setNilaiAngka(sdg.nilai_angka || '85.00');
    setNilaiHuruf(sdg.nilai_huruf || 'A');
    setFormMsg(null);
    setShowNilaiModal(true);
  };

  const handleSaveNilai = async (e) => {
    e.preventDefault();
    if (!selectedSidang) return;
    setFormMsg(null);
    try {
      const res = await api.put(`/sidang-munaqosah/${selectedSidang.id}/nilai`, {
        nilai_angka: nilaiAngka,
        nilai_huruf: nilaiHuruf,
        status: 'SELESAI',
      });
      if (res.data.success) {
        setFormMsg({ type: 'success', text: 'Nilai Munaqosah berhasil disimpan!' });
        fetchSidangs();
        setTimeout(() => setShowNilaiModal(false), 1200);
      }
    } catch (err) {
      setFormMsg({ type: 'error', text: 'Gagal menyimpan nilai.' });
    }
  };

  const openRevisiModal = (sdg, rev) => {
    setSelectedSidang(sdg);
    setSelectedRevisi(rev);
    setCatatanRevisi(rev.catatan || '');
    setStatusRevisi(rev.status);
    setDeadlineRevisi(rev.deadline || '');
    setFormMsg(null);
    setShowRevisiModal(true);
  };

  const handleUpdateRevisi = async (e) => {
    e.preventDefault();
    if (!selectedRevisi) return;
    setFormMsg(null);
    try {
      const res = await api.put(`/sidang-munaqosah/revisi/${selectedRevisi.id}`, {
        catatan: catatanRevisi,
        status: statusRevisi,
        deadline: deadlineRevisi || null,
      });
      if (res.data.success) {
        setFormMsg({ type: 'success', text: 'Revisi pasca-sidang berhasil diperbarui!' });
        fetchSidangs();
        setTimeout(() => setShowRevisiModal(false), 1200);
      }
    } catch (err) {
      setFormMsg({ type: 'error', text: 'Gagal memperbarui catatan revisi.' });
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 bg-white p-6 rounded-2xl border border-slate-200 shadow-xs">
        <div>
          <h2 className="text-xl font-black text-slate-800 tracking-tight">Sidang Munaqosah & Revisi Pasca-Sidang</h2>
          <p className="text-xs text-slate-500 mt-1">Ujian skripsi final, input penilaian dewan penguji, dan penentu kelulusan Yudisium</p>
        </div>

        <button
          onClick={() => { setFormMsg(null); setShowScheduleModal(false); setShowScheduleModal(true); }}
          className="flex items-center gap-2 px-4 py-2 bg-emerald-800 hover:bg-emerald-900 text-white text-xs font-bold rounded-xl shadow-md transition-all cursor-pointer"
        >
          <Plus className="w-3.5 h-3.5" />
          Jadwalkan Sidang Munaqosah
        </button>
      </div>

      {/* List of Munaqosahs */}
      <div className="space-y-6">
        {loading ? (
          <div className="bg-white p-12 text-center text-slate-400 text-xs font-medium rounded-2xl border">Memuat jadwal munaqosah...</div>
        ) : sidangs.length === 0 ? (
          <div className="bg-white p-12 text-center text-slate-400 text-xs font-medium rounded-2xl border">Belum ada jadwal Sidang Munaqosah.</div>
        ) : (
          sidangs.map((sdg) => (
            <div key={sdg.id} className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
              {/* Header Bar */}
              <div className="p-5 bg-emerald-950 text-white flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                <div>
                  <div className="text-xs text-emerald-400 font-bold uppercase tracking-wider">Sidang Munaqosah Skripsi</div>
                  <h3 className="text-base font-black text-white mt-0.5">{sdg.mahasiswa?.nama_lengkap} <span className="font-mono text-xs font-normal text-emerald-300">({sdg.mahasiswa?.nim})</span></h3>
                  <p className="text-xs text-emerald-200 mt-1">{sdg.mahasiswa?.judul_skripsi}</p>
                </div>
                <div className="flex items-center gap-3">
                  <div className="bg-emerald-900 px-4 py-2 rounded-xl text-right text-xs font-medium border border-emerald-800">
                    <div className="text-emerald-300 font-bold">{sdg.tanggal}</div>
                    <div className="text-emerald-100">{sdg.jam_ruang}</div>
                  </div>

                  {/* Grade Badge */}
                  <div className="bg-white text-slate-900 p-2.5 rounded-xl border font-bold text-center min-w-[70px]">
                    <div className="text-[10px] text-slate-400 uppercase tracking-wider">Nilai</div>
                    <div className="text-base font-black text-emerald-800">{sdg.nilai_huruf || '-'}</div>
                    <button onClick={() => openNilaiModal(sdg)} className="text-[9px] text-blue-600 hover:underline block font-semibold">
                      Edit Nilai
                    </button>
                  </div>
                </div>
              </div>

              {/* 4 Examiners Matrix */}
              <div className="p-5">
                <h4 className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-3">Matriks Kontrol Revisi Skripsi Pasca-Sidang:</h4>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                  {sdg.revisis?.map((rev) => (
                    <div key={rev.id} className="p-4 rounded-xl border border-slate-200 bg-slate-50/60 flex flex-col justify-between space-y-3">
                      <div>
                        <div className="flex justify-between items-center mb-1">
                          <span className="text-[10px] font-black uppercase tracking-wider text-slate-500">{rev.peran_penguji}</span>
                          <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                            rev.status === 'ACC' ? 'bg-emerald-100 text-emerald-800' : rev.status === 'PROSES' ? 'bg-amber-100 text-amber-800' : 'bg-rose-100 text-rose-800'
                          }`}>
                            {rev.status}
                          </span>
                        </div>
                        <div className="font-bold text-slate-800 text-xs">{rev.dosen?.nama_gelar || 'Dosen Penguji'}</div>
                        <p className="text-[11px] text-slate-600 mt-2 italic bg-white p-2.5 rounded-lg border border-slate-200">{rev.catatan || 'Belum ada catatan.'}</p>
                      </div>

                      <div className="pt-2 border-t border-slate-200 flex justify-between items-center">
                        <span className="text-[10px] text-slate-400 font-medium">Batas: {rev.deadline || '-'}</span>
                        <button
                          onClick={() => openRevisiModal(sdg, rev)}
                          className="text-[11px] font-bold text-emerald-800 hover:text-emerald-900 bg-emerald-50 hover:bg-emerald-100 px-2.5 py-1 rounded-md border border-emerald-200 cursor-pointer"
                        >
                          Update ACC
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Schedule Modal */}
      <Modal isOpen={showScheduleModal} onClose={() => setShowScheduleModal(false)} title="Penjadwalan Sidang Munaqosah">
        {formMsg && <div className={`p-3 rounded-xl mb-4 text-xs font-bold ${formMsg.type === 'success' ? 'bg-emerald-100 text-emerald-800' : 'bg-rose-100 text-rose-800'}`}>{formMsg.text}</div>}
        <form onSubmit={handleScheduleMunaqosah} className="space-y-4 text-xs">
          <div>
            <label className="block font-bold text-slate-700 mb-1">Mahasiswa Peserta Munaqosah</label>
            <select value={mahasiswaId} onChange={e => setMahasiswaId(e.target.value)} className="w-full p-2.5 border rounded-xl font-medium">
              {mahasiswas.map(m => <option key={m.id} value={m.id}>{m.nim} - {m.nama_lengkap}</option>)}
            </select>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block font-bold text-slate-700 mb-1">Tanggal Ujian</label>
              <input type="date" value={tanggal} onChange={e => setTanggal(e.target.value)} required className="w-full p-2.5 border rounded-xl" />
            </div>
            <div>
              <label className="block font-bold text-slate-700 mb-1">Jam & Ruangan</label>
              <input type="text" value={jamRuang} onChange={e => setJamRuang(e.target.value)} required className="w-full p-2.5 border rounded-xl" />
            </div>
          </div>

          <div className="space-y-3 pt-2 border-t">
            <h4 className="font-bold text-slate-800">Dewan Penguji Munaqosah:</h4>
            <div>
              <label className="block text-[11px] font-semibold text-slate-600">Ketua Majelis Sidang</label>
              <select value={ketuaId} onChange={e => setKetuaId(e.target.value)} className="w-full p-2 border rounded-xl">{dosens.map(d => <option key={d.id} value={d.id}>{d.nama_gelar}</option>)}</select>
            </div>
            <div>
              <label className="block text-[11px] font-semibold text-slate-600">Sekretaris Majelis</label>
              <select value={sekretarisId} onChange={e => setSekretarisId(e.target.value)} className="w-full p-2 border rounded-xl">{dosens.map(d => <option key={d.id} value={d.id}>{d.nama_gelar}</option>)}</select>
            </div>
            <div>
              <label className="block text-[11px] font-semibold text-slate-600">Penguji Utama I</label>
              <select value={penguji1Id} onChange={e => setPenguji1Id(e.target.value)} className="w-full p-2 border rounded-xl">{dosens.map(d => <option key={d.id} value={d.id}>{d.nama_gelar}</option>)}</select>
            </div>
            <div>
              <label className="block text-[11px] font-semibold text-slate-600">Penguji Utama II</label>
              <select value={penguji2Id} onChange={e => setPenguji2Id(e.target.value)} className="w-full p-2 border rounded-xl">{dosens.map(d => <option key={d.id} value={d.id}>{d.nama_gelar}</option>)}</select>
            </div>
          </div>

          <button type="submit" className="w-full py-3 bg-emerald-800 text-white font-bold rounded-xl shadow-md">Simpan Jadwal Sidang</button>
        </form>
      </Modal>

      {/* Nilai Modal */}
      <Modal isOpen={showNilaiModal} onClose={() => setShowNilaiModal(false)} title="Input Nilai Hasil Ujian Munaqosah">
        {formMsg && <div className={`p-3 rounded-xl mb-4 text-xs font-bold ${formMsg.type === 'success' ? 'bg-emerald-100 text-emerald-800' : 'bg-rose-100 text-rose-800'}`}>{formMsg.text}</div>}
        <form onSubmit={handleSaveNilai} className="space-y-4 text-xs">
          <div>
            <label className="block font-bold text-slate-700 mb-1">Nilai Angka (0.00 - 100.00)</label>
            <input type="number" step="0.01" value={nilaiAngka} onChange={e => setNilaiAngka(e.target.value)} required className="w-full p-2.5 border rounded-xl font-mono font-bold" />
          </div>
          <div>
            <label className="block font-bold text-slate-700 mb-1">Nilai Huruf (Grade)</label>
            <select value={nilaiHuruf} onChange={e => setNilaiHuruf(e.target.value)} className="w-full p-2.5 border rounded-xl font-bold">
              <option value="A">A (Istimewa)</option>
              <option value="A-">A- (Sangat Baik)</option>
              <option value="B+">B+ (Baik)</option>
              <option value="B">B (Cukup Baik)</option>
            </select>
          </div>
          <button type="submit" className="w-full py-3 bg-emerald-800 text-white font-bold rounded-xl shadow-md">Simpan Nilai Sidang</button>
        </form>
      </Modal>

      {/* Update Revisi Modal */}
      <Modal isOpen={showRevisiModal} onClose={() => setShowRevisiModal(false)} title={`Revisi Skripsi Pasca-Sidang (${selectedRevisi?.peran_penguji})`}>
        {formMsg && <div className={`p-3 rounded-xl mb-4 text-xs font-bold ${formMsg.type === 'success' ? 'bg-emerald-100 text-emerald-800' : 'bg-rose-100 text-rose-800'}`}>{formMsg.text}</div>}
        <form onSubmit={handleUpdateRevisi} className="space-y-4 text-xs">
          <div>
            <label className="block font-bold text-slate-700 mb-1">Status ACC Revisi</label>
            <select value={statusRevisi} onChange={e => setStatusRevisi(e.target.value)} className="w-full p-2.5 border rounded-xl font-bold">
              <option value="PENDING">🔴 PENDING (Belum ACC)</option>
              <option value="PROSES">🟡 PROSES (Dalam Perbaikan)</option>
              <option value="ACC">🟢 ACC (Persetujuan Final Yudisium)</option>
            </select>
          </div>

          <div>
            <label className="block font-bold text-slate-700 mb-1">Batas Waktu Penyelesaian (Deadline)</label>
            <input type="date" value={deadlineRevisi} onChange={e => setDeadlineRevisi(e.target.value)} className="w-full p-2.5 border rounded-xl" />
          </div>

          <div>
            <label className="block font-bold text-slate-700 mb-1">Catatan Poin Revisi Skripsi Final</label>
            <textarea value={catatanRevisi} onChange={e => setCatatanRevisi(e.target.value)} rows="4" className="w-full p-2.5 border rounded-xl" placeholder="Catatan perbaikan skripsi dari penguji munaqosah..." />
          </div>

          <button type="submit" className="w-full py-3 bg-emerald-800 text-white font-bold rounded-xl shadow-md">Simpan Catatan Revisi</button>
        </form>
      </Modal>
    </div>
  );
}
