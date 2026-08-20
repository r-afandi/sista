import React, { useState, useEffect } from 'react';
import { 
  User, 
  GitCommit, 
  BookOpen, 
  CheckCircle2, 
  Clock, 
  AlertCircle, 
  FileText, 
  Plus, 
  ShieldCheck, 
  GraduationCap,
  Calendar,
  X
} from 'lucide-react';
import api from '../api';
import Modal from './Modal';

export default function MahasiswaDetailModal({ isOpen, onClose, mahasiswaId, onUpdate }) {
  const [activeTab, setActiveTab] = useState('ringkasan'); // 'ringkasan' | 'alur' | 'logbook'
  const [mhs, setMhs] = useState(null);
  const [logbooks, setLogbooks] = useState([]);
  const [eligibility, setEligibility] = useState(null);
  const [loading, setLoading] = useState(true);
  const [dosens, setDosens] = useState([]);

  // Logbook creation state
  const [showAddLogbook, setShowAddLogbook] = useState(false);
  const [logTanggal, setLogTanggal] = useState(new Date().toISOString().split('T')[0]);
  const [logCatatan, setLogCatatan] = useState('');
  const [logStatus, setLogStatus] = useState('ACC');
  const [logDosenId, setLogDosenId] = useState('');
  const [logMsg, setLogMsg] = useState(null);

  // Step update message
  const [stepMsg, setStepMsg] = useState(null);

  const stepsList = [
    { step: 1, title: 'Pengajuan Judul & Proposal', desc: 'Mahasiswa merumuskan draft awal proposal skripsi' },
    { step: 2, title: 'Plotting Dosen Pembimbing', desc: 'Kaprodi/Staf menentukan dosen pembimbing utama' },
    { step: 3, title: 'Proses Bimbingan Skripsi', desc: 'Konsultasi rutin logbook digital min. 8x bernilai ACC' },
    { step: 4, title: 'Seminar Proposal (Sempro)', desc: 'Pelaksanaan ujian sempro & lembar revisi 4 penguji' },
    { step: 5, title: 'ACC Skripsi Final', desc: 'Penyelesaian naskah skripsi Bab 4-5 & persetujuan dospem' },
    { step: 6, title: 'Menunggu Ujian Munaqosah', desc: 'Verifikasi berkas & penjadwalan sidang munaqosah' },
    { step: 7, title: 'Sidang Munaqosah Selesai', desc: 'Ujian skripsi final & matriks revisi pasca-sidang' },
    { step: 8, title: 'Yudisium & Kelulusan', desc: 'ACC dari seluruh 4 penguji & penetapan kelulusan' },
  ];

  useEffect(() => {
    if (isOpen && mahasiswaId) {
      setActiveTab('ringkasan');
      fetchDetailData();
      fetchDosens();
    }
  }, [isOpen, mahasiswaId]);

  const fetchDosens = async () => {
    try {
      const res = await api.get('/dosen?per_page=100');
      if (res.data.success) {
        setDosens(res.data.data);
      }
    } catch (e) {
      console.error(e);
    }
  };

  const fetchDetailData = async () => {
    setLoading(true);
    try {
      const [mRes, lRes, eRes] = await Promise.all([
        api.get(`/mahasiswa/${mahasiswaId}`),
        api.get('/logbook', { params: { mahasiswa_id: mahasiswaId, per_page: 100 } }),
        api.get(`/logbook/check-eligibility/${mahasiswaId}`)
      ]);

      if (mRes.data.success) {
        setMhs(mRes.data.data);
        if (mRes.data.data.pembimbing_id) {
          setLogDosenId(mRes.data.data.pembimbing_id);
        }
      }
      if (lRes.data.success) {
        setLogbooks(lRes.data.data);
      }
      if (eRes.data.success) {
        setEligibility(eRes.data.data);
      }
    } catch (e) {
      console.error('Error fetching detail:', e);
    } finally {
      setLoading(false);
    }
  };

  const handleStepChange = async (targetStep) => {
    if (!mhs) return;
    setStepMsg(null);
    try {
      const stepObj = stepsList.find(s => s.step === targetStep);
      const res = await api.put(`/mahasiswa/${mhs.id}/step`, {
        step_tahap: targetStep,
        status_detail: stepObj ? stepObj.title : `Tahap ${targetStep}`,
      });
      if (res.data.success) {
        setMhs({ ...mhs, step_tahap: targetStep, status_detail: stepObj?.title });
        setStepMsg({ type: 'success', text: `Status berhasil diubah ke Tahap ${targetStep}!` });
        if (onUpdate) onUpdate();
      }
    } catch (e) {
      setStepMsg({ type: 'error', text: 'Gagal memperbarui tahapan.' });
    }
  };

  const handleAddLogbookSubmit = async (e) => {
    e.preventDefault();
    setLogMsg(null);
    try {
      const res = await api.post('/logbook', {
        mahasiswa_id: mhs.id,
        dosen_id: logDosenId || mhs.pembimbing_id,
        tanggal: logTanggal,
        catatan: logCatatan,
        status: logStatus,
      });

      if (res.data.success) {
        setLogMsg({ type: 'success', text: 'Catatan logbook berhasil ditambahkan!' });
        setLogCatatan('');
        setShowAddLogbook(false);
        fetchDetailData();
        if (onUpdate) onUpdate();
      }
    } catch (err) {
      setLogMsg({ type: 'error', text: err.response?.data?.message || 'Gagal membuat logbook.' });
    }
  };

  if (!isOpen) return null;

  return (
    <Modal 
      isOpen={isOpen} 
      onClose={onClose} 
      title={`Detail & Real-Time Monitoring: ${mhs ? mhs.nama_lengkap : 'Mahasiswa'}`} 
      maxWidth="max-w-4xl"
    >
      {loading ? (
        <div className="py-16 text-center text-slate-400 text-sm font-medium animate-pulse">
          Memuat rincian data mahasiswa...
        </div>
      ) : !mhs ? (
        <div className="py-12 text-center text-rose-500 text-sm font-bold">
          Data mahasiswa tidak ditemukan.
        </div>
      ) : (
        <div className="space-y-5 text-xs">
          {/* Top Info Banner */}
          <div className="bg-emerald-950 text-white p-5 rounded-2xl flex flex-col md:flex-row justify-between items-start md:items-center gap-4 shadow-md">
            <div>
              <div className="flex items-center gap-2">
                <span className="font-mono text-emerald-300 font-extrabold text-sm">{mhs.nim}</span>
                <span className="bg-emerald-800 text-emerald-100 text-[10px] font-bold px-2 py-0.5 rounded uppercase">
                  {mhs.program_studi?.kode || mhs.nama_prodi || 'PRODI'}
                </span>
              </div>
              <h2 className="text-lg font-black text-white mt-0.5">{mhs.nama_lengkap}</h2>
              <p className="text-xs text-emerald-200 mt-1 max-w-xl italic">"{mhs.judul_skripsi || 'Belum ada judul skripsi'}"</p>
            </div>
            
            <div className="bg-emerald-900/80 border border-emerald-700/60 p-3 rounded-xl text-right flex flex-col justify-center">
              <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-400">Posisi Tahapan</span>
              <span className="text-sm font-black text-white">Tahap {mhs.step_tahap} dari 8</span>
              <span className="text-[11px] text-emerald-200 font-medium truncate max-w-[200px]">{mhs.status_detail}</span>
            </div>
          </div>

          {/* Navigation Tabs */}
          <div className="flex border-b border-slate-200 gap-2">
            <button
              onClick={() => setActiveTab('ringkasan')}
              className={`flex items-center gap-2 px-4 py-2.5 font-bold text-xs border-b-2 transition-colors cursor-pointer ${
                activeTab === 'ringkasan' 
                  ? 'border-emerald-700 text-emerald-800 bg-emerald-50/50' 
                  : 'border-transparent text-slate-500 hover:text-slate-800'
              }`}
            >
              <User className="w-4 h-4" />
              Profil & Ringkasan
            </button>

            <button
              onClick={() => setActiveTab('alur')}
              className={`flex items-center gap-2 px-4 py-2.5 font-bold text-xs border-b-2 transition-colors cursor-pointer ${
                activeTab === 'alur' 
                  ? 'border-emerald-700 text-emerald-800 bg-emerald-50/50' 
                  : 'border-transparent text-slate-500 hover:text-slate-800'
              }`}
            >
              <GitCommit className="w-4 h-4" />
              Alur 8 Tahap Skripsi
            </button>

            <button
              onClick={() => setActiveTab('logbook')}
              className={`flex items-center gap-2 px-4 py-2.5 font-bold text-xs border-b-2 transition-colors cursor-pointer ${
                activeTab === 'logbook' 
                  ? 'border-emerald-700 text-emerald-800 bg-emerald-50/50' 
                  : 'border-transparent text-slate-500 hover:text-slate-800'
              }`}
            >
              <BookOpen className="w-4 h-4" />
              Logbook Digital
              {eligibility && (
                <span className={`px-1.5 py-0.5 rounded-full text-[10px] ${
                  eligibility.is_layak ? 'bg-emerald-200 text-emerald-900 font-bold' : 'bg-slate-200 text-slate-700'
                }`}>
                  {eligibility.total_acc}/8 ACC
                </span>
              )}
            </button>
          </div>

          {/* TAB 1: RINGKASAN */}
          {activeTab === 'ringkasan' && (
            <div className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 space-y-3">
                  <h4 className="font-extrabold text-slate-800 text-xs uppercase tracking-wider text-emerald-800">
                    Informasi Akademik
                  </h4>
                  <div className="space-y-2">
                    <div>
                      <span className="text-slate-400 block text-[10px] uppercase font-bold">NIM</span>
                      <span className="font-mono font-bold text-slate-800 text-sm">{mhs.nim}</span>
                    </div>
                    <div>
                      <span className="text-slate-400 block text-[10px] uppercase font-bold">Nama Mahasiswa</span>
                      <span className="font-bold text-slate-900">{mhs.nama_lengkap}</span>
                    </div>
                    <div>
                      <span className="text-slate-400 block text-[10px] uppercase font-bold">Program Studi</span>
                      <span className="font-medium text-slate-700">{mhs.program_studi?.nama_prodi || mhs.nama_prodi || '-'}</span>
                    </div>
                  </div>
                </div>

                <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 space-y-3">
                  <h4 className="font-extrabold text-slate-800 text-xs uppercase tracking-wider text-emerald-800">
                    Dosen Pembimbing & Status
                  </h4>
                  <div className="space-y-2">
                    <div>
                      <span className="text-slate-400 block text-[10px] uppercase font-bold">Dosen Pembimbing Utama</span>
                      <span className="font-bold text-emerald-900">{mhs.pembimbing?.nama_gelar || mhs.dospem || 'Belum Di-plotting'}</span>
                    </div>
                    <div>
                      <span className="text-slate-400 block text-[10px] uppercase font-bold">Total ACC Logbook</span>
                      <span className="font-bold text-slate-800">{logbooks.filter(l => l.status === 'ACC').length} Consultation Logbook</span>
                    </div>
                    <div>
                      <span className="text-slate-400 block text-[10px] uppercase font-bold">Kelayakan Sempro</span>
                      {eligibility?.is_layak ? (
                        <span className="inline-flex items-center gap-1 font-bold text-emerald-700 bg-emerald-100 px-2 py-0.5 rounded text-[11px]">
                          ✓ Layak Maju Sempro (&ge; 8x ACC)
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 font-medium text-amber-700 bg-amber-50 px-2 py-0.5 rounded text-[11px]">
                          Belum Layak (&lt; 8x ACC)
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              </div>

              <div className="bg-white p-4 rounded-xl border border-slate-200">
                <h4 className="font-bold text-slate-700 mb-1">Judul Proposal / Skripsi:</h4>
                <p className="text-slate-800 bg-slate-50 p-3 rounded-lg border border-slate-200 font-medium leading-relaxed">
                  {mhs.judul_skripsi || 'Judul skripsi belum ditentukan.'}
                </p>
              </div>
            </div>
          )}

          {/* TAB 2: ALUR 8 TAHAP SKRIPSI OTOMATIS */}
          {activeTab === 'alur' && (
            <div className="space-y-4">
              <div className="bg-emerald-50 border border-emerald-200 p-3 rounded-xl flex items-center justify-between text-xs text-emerald-900">
                <span>Klik pada salah satu tahapan di bawah ini untuk memperbarui status alur skripsi mahasiswa ini.</span>
                <span className="font-black bg-emerald-800 text-white px-2.5 py-1 rounded">
                  Posisi: Tahap {mhs.step_tahap}
                </span>
              </div>

              {stepMsg && (
                <div className={`p-3 rounded-xl font-bold ${stepMsg.type === 'success' ? 'bg-emerald-100 text-emerald-800' : 'bg-rose-100 text-rose-800'}`}>
                  {stepMsg.text}
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3">
                {stepsList.map((item) => {
                  const isCurrent = mhs.step_tahap === item.step;
                  const isCompleted = mhs.step_tahap > item.step;

                  return (
                    <div
                      key={item.step}
                      onClick={() => handleStepChange(item.step)}
                      className={`p-3 rounded-xl border transition-all cursor-pointer flex flex-col justify-between ${
                        isCurrent
                          ? 'bg-emerald-950 text-white border-emerald-800 shadow-md ring-2 ring-emerald-600/30'
                          : isCompleted
                          ? 'bg-emerald-50 border-emerald-200 hover:bg-emerald-100 text-slate-800'
                          : 'bg-slate-50 border-slate-200 opacity-60 hover:opacity-100 text-slate-700'
                      }`}
                    >
                      <div>
                        <div className="flex items-center justify-between mb-1.5">
                          <span className={`w-6 h-6 rounded-full flex items-center justify-center font-bold text-[11px] ${
                            isCurrent ? 'bg-emerald-500 text-white' : isCompleted ? 'bg-emerald-700 text-white' : 'bg-slate-200 text-slate-600'
                          }`}>
                            {isCompleted ? <CheckCircle2 className="w-3.5 h-3.5" /> : item.step}
                          </span>
                          <span className={`text-[9px] font-bold uppercase tracking-wider ${isCurrent ? 'text-emerald-300' : 'text-slate-400'}`}>
                            Tahap {item.step}
                          </span>
                        </div>
                        <h4 className={`font-black text-xs leading-snug ${isCurrent ? 'text-white' : 'text-slate-900'}`}>{item.title}</h4>
                        <p className={`text-[10px] mt-1 ${isCurrent ? 'text-emerald-200' : 'text-slate-500'}`}>{item.desc}</p>
                      </div>

                      <div className={`mt-3 pt-1.5 border-t text-[10px] font-semibold ${isCurrent ? 'border-emerald-800 text-emerald-300' : 'border-slate-200 text-slate-400'}`}>
                        {isCurrent ? '✓ Aktif Saat Ini' : isCompleted ? '✓ Selesai' : 'Pilih Tahap Ini'}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* TAB 3: LOGBOOK DIGITAL */}
          {activeTab === 'logbook' && (
            <div className="space-y-4">
              {/* Eligibility & Header */}
              <div className="bg-white p-4 rounded-xl border border-slate-200 flex flex-col md:flex-row justify-between items-start md:items-center gap-3">
                <div className="flex items-center gap-3">
                  <div className={`w-10 h-10 rounded-xl flex items-center justify-center font-bold ${
                    eligibility?.is_layak ? 'bg-emerald-100 text-emerald-700' : 'bg-amber-100 text-amber-700'
                  }`}>
                    {eligibility?.is_layak ? <CheckCircle2 className="w-6 h-6" /> : <AlertCircle className="w-6 h-6" />}
                  </div>
                  <div>
                    <div className="font-extrabold text-slate-800 text-xs">
                      Status Bimbingan Logbook: {eligibility?.total_acc || 0}x ACC Bimbingan
                    </div>
                    <div className="text-[11px] text-slate-500">
                      {eligibility?.is_layak 
                        ? 'Memenuhi syarat minimal 8x ACC untuk mendaftar Seminar Proposal (Sempro).' 
                        : `Kurang ${8 - (eligibility?.total_acc || 0)}x bimbingan lagi untuk memenuhi syarat 8x ACC Sempro.`}
                    </div>
                  </div>
                </div>

                <button
                  onClick={() => setShowAddLogbook(!showAddLogbook)}
                  className="flex items-center gap-1.5 px-3 py-2 bg-emerald-800 hover:bg-emerald-900 text-white font-bold text-xs rounded-xl shadow-xs cursor-pointer transition-all"
                >
                  <Plus className="w-4 h-4" />
                  {showAddLogbook ? 'Batal' : 'Tambah Catatan Logbook'}
                </button>
              </div>

              {logMsg && (
                <div className={`p-3 rounded-xl font-bold ${logMsg.type === 'success' ? 'bg-emerald-100 text-emerald-800' : 'bg-rose-100 text-rose-800'}`}>
                  {logMsg.text}
                </div>
              )}

              {/* Add Logbook Form */}
              {showAddLogbook && (
                <form onSubmit={handleAddLogbookSubmit} className="bg-slate-50 p-4 rounded-xl border border-slate-200 space-y-3">
                  <h4 className="font-extrabold text-slate-800 text-xs">Input Entri Logbook Bimbingan Baru</h4>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                    <div>
                      <label className="block text-[11px] font-bold text-slate-700 mb-1">Tanggal Consultation</label>
                      <input 
                        type="date" 
                        value={logTanggal} 
                        onChange={e => setLogTanggal(e.target.value)} 
                        required 
                        className="w-full p-2 bg-white border border-slate-200 rounded-lg text-xs" 
                      />
                    </div>

                    <div>
                      <label className="block text-[11px] font-bold text-slate-700 mb-1">Dosen Pembimbing</label>
                      <select 
                        value={logDosenId} 
                        onChange={e => setLogDosenId(e.target.value)} 
                        className="w-full p-2 bg-white border border-slate-200 rounded-lg text-xs"
                      >
                        <option value="">-- Pilih Dosen --</option>
                        {dosens.map(d => (
                          <option key={d.id} value={d.id}>{d.nama_gelar}</option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="block text-[11px] font-bold text-slate-700 mb-1">Status Penilaian</label>
                      <select 
                        value={logStatus} 
                        onChange={e => setLogStatus(e.target.value)} 
                        className="w-full p-2 bg-white border border-slate-200 rounded-lg text-xs font-bold text-slate-800"
                      >
                        <option value="ACC">✓ ACC (Disetujui)</option>
                        <option value="REVISI">✏ Perlu Revisi</option>
                        <option value="KONSULTASI_AWAL">💬 Konsultasi Awal</option>
                      </select>
                    </div>
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold text-slate-700 mb-1">Catatan / Arahan Bimbingan</label>
                    <textarea 
                      value={logCatatan} 
                      onChange={e => setLogCatatan(e.target.value)} 
                      rows="2" 
                      required 
                      className="w-full p-2 bg-white border border-slate-200 rounded-lg text-xs" 
                      placeholder="Tuliskan materi konsultasi dan instruksi dosen..."
                    />
                  </div>

                  <button 
                    type="submit" 
                    className="w-full py-2 bg-emerald-800 text-white font-bold rounded-lg shadow-xs hover:bg-emerald-900"
                  >
                    Simpan Entri Logbook
                  </button>
                </form>
              )}

              {/* Logbook Records List */}
              <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="bg-slate-100/70 border-b border-slate-200 text-[10px] font-bold text-slate-600 uppercase tracking-wider">
                      <th className="py-2.5 px-3">Tanggal</th>
                      <th className="py-2.5 px-3">Dosen Pembimbing</th>
                      <th className="py-2.5 px-3">Catatan / Materi</th>
                      <th className="py-2.5 px-3 text-center">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {logbooks.length === 0 ? (
                      <tr>
                        <td colSpan="4" className="text-center py-8 text-slate-400 font-medium">
                          Belum ada catatan logbook bimbingan untuk mahasiswa ini.
                        </td>
                      </tr>
                    ) : (
                      logbooks.map(log => (
                        <tr key={log.id} className="hover:bg-slate-50">
                          <td className="py-2.5 px-3 font-mono font-bold text-slate-700">{log.tanggal}</td>
                          <td className="py-2.5 px-3 font-bold text-slate-800">{log.dosen?.nama_gelar || 'Dosen Pembimbing'}</td>
                          <td className="py-2.5 px-3 text-slate-700">{log.catatan}</td>
                          <td className="py-2.5 px-3 text-center">
                            {log.status === 'ACC' ? (
                              <span className="bg-emerald-100 text-emerald-800 border border-emerald-200 font-bold text-[10px] px-2 py-0.5 rounded-full">
                                ✓ ACC
                              </span>
                            ) : log.status === 'REVISI' ? (
                              <span className="bg-amber-100 text-amber-800 border border-amber-200 font-bold text-[10px] px-2 py-0.5 rounded-full">
                                ✏ Revisi
                              </span>
                            ) : (
                              <span className="bg-blue-100 text-blue-800 border border-blue-200 font-bold text-[10px] px-2 py-0.5 rounded-full">
                                💬 Awal
                              </span>
                            )}
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      )}
    </Modal>
  );
}
