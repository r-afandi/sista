import React, { useState, useEffect } from 'react';
import { 
  ArrowLeft, 
  User, 
  FileText, 
  BookOpen, 
  CheckCircle2, 
  AlertCircle, 
  Plus, 
  Paperclip,
  Upload,
  Building,
  GraduationCap,
  ChevronDown,
  Edit3,
  ExternalLink,
  FileCheck,
  FolderArchive
} from 'lucide-react';
import api from '../api';
import Modal from '../components/Modal';

export default function MahasiswaDetailView({ mahasiswaId, onBack, user }) {
  const [activeTab, setActiveTab] = useState('ringkasan'); // 'ringkasan' | 'naskah' | 'logbook'
  const [mhs, setMhs] = useState(null);
  const [logbooks, setLogbooks] = useState([]);
  const [eligibility, setEligibility] = useState(null);
  const [loading, setLoading] = useState(true);
  const [dosens, setDosens] = useState([]);

  // Status Step dropdown state
  const [stepMsg, setStepMsg] = useState(null);

  // Logbook form state with file upload support
  const [showAddLogbook, setShowAddLogbook] = useState(false);
  const [logTanggal, setLogTanggal] = useState(new Date().toISOString().split('T')[0]);
  const [logCatatan, setLogCatatan] = useState('');
  const [logStatus, setLogStatus] = useState('ACC');
  const [logDosenId, setLogDosenId] = useState('');
  const [logFileName, setLogFileName] = useState('');
  const [logFilePath, setLogFilePath] = useState('');
  const [selectedLogFile, setSelectedLogFile] = useState(null);
  const [logMsg, setLogMsg] = useState(null);

  // Thesis Document Items State (Sampul s/d Lampiran)
  const initialDocumentList = [
    { id: 'sampul', title: 'Sampul / Cover Skripsi', icon: '📕', status: 'ACC', filename: 'Cover_Skripsi_Final.pdf', updated: '2026-08-10' },
    { id: 'pengesahan', title: 'Halaman Pengesahan Pembimbing', icon: '📑', status: 'ACC', filename: 'Lembar_Pengesahan_Signed.pdf', updated: '2026-08-12' },
    { id: 'daftar_isi', title: 'Daftar Isi, Tabel & Gambar', icon: '📑', status: 'ACC', filename: 'Daftar_Isi_Naskah.pdf', updated: '2026-08-13' },
    { id: 'abstrak', title: 'Abstrak (Bahasa Indonesia & English)', icon: '📝', status: 'ACC', filename: 'Abstrak_Bilingual.pdf', updated: '2026-08-14' },
    { id: 'bab1', title: 'Bab 1: Pendahuluan', icon: '📖', status: 'ACC', filename: 'Bab1_Pendahuluan_v2.docx', updated: '2026-08-15' },
    { id: 'bab2', title: 'Bab 2: Landasan Teori & Tinjauan Pustaka', icon: '📖', status: 'ACC', filename: 'Bab2_Teori_Tinjauan.docx', updated: '2026-08-16' },
    { id: 'bab3', title: 'Bab 3: Metodologi Penelitian', icon: '📖', status: 'ACC', filename: 'Bab3_Metode.docx', updated: '2026-08-16' },
    { id: 'bab4', title: 'Bab 4: Hasil Penelitian & Pembahasan', icon: '📖', status: 'REVISI', filename: 'Bab4_Hasil_Draft3.docx', updated: '2026-08-18' },
    { id: 'bab5', title: 'Bab 5: Penutup & Kesimpulan', icon: '📖', status: 'DRAFT', filename: 'Bab5_Draft_Awal.docx', updated: '2026-08-18' },
    { id: 'lampiran', title: 'Daftar Pustaka, Transkrip & Lampiran', icon: '📚', status: 'DRAFT', filename: 'Lampiran_Dokumen_Instrumen.zip', updated: '2026-08-18' },
  ];

  const [documentList, setDocumentList] = useState(initialDocumentList);
  const [showDocModal, setShowDocModal] = useState(false);
  const [selectedDocItem, setSelectedDocItem] = useState(null);
  const [docStatus, setDocStatus] = useState('ACC');
  const [docFileName, setDocFileName] = useState('');
  const [selectedDocFile, setSelectedDocFile] = useState(null);

  const stepsList = [
    { step: 1, title: 'Tahap 1: Pengajuan Judul & Proposal' },
    { step: 2, title: 'Tahap 2: Plotting Dosen Pembimbing' },
    { step: 3, title: 'Tahap 3: Proses Bimbingan Skripsi' },
    { step: 4, title: 'Tahap 4: Seminar Proposal (Sempro)' },
    { step: 5, title: 'Tahap 5: ACC Skripsi Final' },
    { step: 6, title: 'Tahap 6: Menunggu Ujian Munaqosah' },
    { step: 7, title: 'Tahap 7: Sidang Munaqosah Selesai' },
    { step: 8, title: 'Tahap 8: Yudisium & Kelulusan' },
  ];

  useEffect(() => {
    if (mahasiswaId) {
      fetchDetailData();
      fetchDosens();
    }
  }, [mahasiswaId]);

  const fetchDosens = async () => {
    try {
      const res = await api.get('/dosen?per_page=100');
      if (res.data.success) {
        setDosens(res.data.data);
      }
    } catch (e) { console.error(e); }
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
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const handleStepSelectChange = async (targetStep) => {
    if (!mhs) return;
    setStepMsg(null);
    try {
      const stepObj = stepsList.find(s => s.step === Number(targetStep));
      const res = await api.put(`/mahasiswa/${mhs.id}/step`, {
        step_tahap: Number(targetStep),
        status_detail: stepObj ? stepObj.title : `Tahap ${targetStep}`,
      });
      if (res.data.success) {
        setMhs({ ...mhs, step_tahap: Number(targetStep), status_detail: stepObj?.title });
        setStepMsg({ type: 'success', text: `Status alur skripsi berhasil diubah ke Tahap ${targetStep}!` });
        setTimeout(() => setStepMsg(null), 3000);
      }
    } catch (e) {
      setStepMsg({ type: 'error', text: 'Gagal memperbarui status tahapan skripsi.' });
    }
  };

  const handleLogFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setSelectedLogFile(file);
      setLogFileName(file.name);
    }
  };

  const handleDocFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setSelectedDocFile(file);
      setDocFileName(file.name);
    }
  };

  const handleAddLogbookSubmit = async (e) => {
    e.preventDefault();
    setLogMsg(null);
    try {
      const payload = {
        mahasiswa_id: mhs.id,
        dosen_id: logDosenId || mhs.pembimbing_id,
        tanggal: logTanggal,
        catatan: logCatatan,
        status: logStatus,
        file_name: logFileName || (selectedLogFile ? selectedLogFile.name : null),
        file_path: logFilePath || (selectedLogFile ? `uploads/logbook/${selectedLogFile.name}` : null)
      };

      const res = await api.post('/logbook', payload);

      if (res.data.success) {
        setLogMsg({ type: 'success', text: 'Catatan logbook bimbingan & file lampiran berhasil disimpan!' });
        setLogCatatan('');
        setLogFileName('');
        setLogFilePath('');
        setSelectedLogFile(null);
        setShowAddLogbook(false);
        fetchDetailData();
      }
    } catch (err) {
      setLogMsg({ type: 'error', text: err.response?.data?.message || 'Gagal menyimpan logbook.' });
    }
  };

  const openDocEditModal = (item) => {
    setSelectedDocItem(item);
    setDocStatus(item.status);
    setDocFileName(item.filename);
    setSelectedDocFile(null);
    setShowDocModal(true);
  };

  const handleDocUpdate = (e) => {
    e.preventDefault();
    if (!selectedDocItem) return;
    setDocumentList(prev => prev.map(doc => {
      if (doc.id === selectedDocItem.id) {
        return {
          ...doc,
          status: docStatus,
          filename: selectedDocFile ? selectedDocFile.name : docFileName,
          updated: new Date().toISOString().split('T')[0]
        };
      }
      return doc;
    }));
    setShowDocModal(false);
  };

  if (loading) {
    return (
      <div className="bg-white p-16 rounded-2xl border text-center text-slate-400 font-medium text-sm animate-pulse">
        Memuat rincian data mahasiswa...
      </div>
    );
  }

  if (!mhs) {
    return (
      <div className="bg-white p-12 rounded-2xl border text-center space-y-4">
        <div className="text-rose-500 font-bold text-base">Data mahasiswa tidak ditemukan.</div>
        <button onClick={onBack} className="px-4 py-2 bg-slate-100 text-slate-700 font-bold text-xs rounded-xl">
          &larr; Kembali ke Daftar
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Top Navigation Bar */}
      <div className="flex items-center justify-between bg-white p-4 rounded-2xl border border-slate-200 shadow-xs">
        <button
          onClick={onBack}
          className="flex items-center gap-2 px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold rounded-xl transition-colors cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          Kembali ke Daftar Mahasiswa
        </button>
        <div className="text-xs text-slate-400 font-bold uppercase tracking-wider">
          Rincian Mahasiswa & Data Skripsi
        </div>
      </div>

      {/* Main Banner Header with DROPDOWN STATUS TAHAP SKRIPSI */}
      <div className="bg-emerald-950 text-white p-6 rounded-2xl shadow-xl space-y-4">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <div>
            <div className="flex items-center gap-2">
              <span className="font-mono text-emerald-300 font-extrabold text-sm">{mhs.nim}</span>
              <span className="bg-emerald-800 text-emerald-100 text-[10px] font-extrabold px-2.5 py-0.5 rounded uppercase">
                {mhs.program_studi?.kode || mhs.nama_prodi || 'PRODI'}
              </span>
            </div>
            <h1 className="text-2xl font-black text-white mt-1">{mhs.nama_lengkap}</h1>
            <p className="text-xs text-emerald-200 mt-1 max-w-2xl italic leading-relaxed">
              "{mhs.judul_skripsi || 'Belum ada judul skripsi'}"
            </p>
          </div>

          {/* BADGE STATUS TAHAP SKRIPSI TERPILIH */}
          <div className="bg-emerald-900/90 border border-emerald-700/90 p-4 rounded-2xl text-left min-w-[260px] space-y-1 shadow-inner">
            <span className="text-[10px] font-extrabold uppercase tracking-wider text-emerald-400">Status / Tahap Skripsi</span>
            <div className="text-sm font-black text-white">
              Tahap {mhs.step_tahap}: {mhs.status_detail}
            </div>
          </div>
        </div>

        {stepMsg && (
          <div className={`p-3 rounded-xl text-xs font-bold ${stepMsg.type === 'success' ? 'bg-emerald-100 text-emerald-900' : 'bg-rose-100 text-rose-900'}`}>
            {stepMsg.text}
          </div>
        )}
      </div>

      {/* Navigation Tabs */}
      <div className="bg-white rounded-2xl border border-slate-200 p-2 flex border-b gap-2 shadow-xs">
        <button
          onClick={() => setActiveTab('ringkasan')}
          className={`flex-1 flex items-center justify-center gap-2 py-3 font-bold text-xs rounded-xl transition-all cursor-pointer ${
            activeTab === 'ringkasan' 
              ? 'bg-emerald-800 text-white shadow-xs' 
              : 'text-slate-600 hover:bg-slate-100'
          }`}
        >
          <User className="w-4 h-4" />
          Profil & Informasi Umum
        </button>

        <button
          onClick={() => setActiveTab('naskah')}
          className={`flex-1 flex items-center justify-center gap-2 py-3 font-bold text-xs rounded-xl transition-all cursor-pointer ${
            activeTab === 'naskah' 
              ? 'bg-emerald-800 text-white shadow-xs' 
              : 'text-slate-600 hover:bg-slate-100'
          }`}
        >
          <FileText className="w-4 h-4" />
          Data Skripsi (Sampul - Lampiran)
        </button>

        <button
          onClick={() => setActiveTab('logbook')}
          className={`flex-1 flex items-center justify-center gap-2 py-3 font-bold text-xs rounded-xl transition-all cursor-pointer ${
            activeTab === 'logbook' 
              ? 'bg-emerald-800 text-white shadow-xs' 
              : 'text-slate-600 hover:bg-slate-100'
          }`}
        >
          <BookOpen className="w-4 h-4" />
          Logbook Digital & Upload Bukti
          {eligibility && (
            <span className={`ml-1.5 px-2 py-0.5 rounded-full text-[10px] ${
              eligibility.is_layak ? 'bg-emerald-200 text-emerald-950 font-extrabold' : 'bg-slate-200 text-slate-800 font-bold'
            }`}>
              {eligibility.total_acc}/8 ACC
            </span>
          )}
        </button>
      </div>

      {/* TAB 1: RINGKASAN */}
      {activeTab === 'ringkasan' && (
        <div className="space-y-6 text-xs">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs space-y-4">
              <div className="flex items-center gap-2 border-b pb-3">
                <GraduationCap className="w-5 h-5 text-emerald-800" />
                <h3 className="font-extrabold text-slate-800 text-sm uppercase tracking-wider">Identitas Mahasiswa</h3>
              </div>
              
              <div className="space-y-3">
                <div className="flex justify-between items-center py-1.5 border-b border-slate-100">
                  <span className="text-slate-500 font-medium">NIM Mahasiswa:</span>
                  <span className="font-mono font-bold text-slate-900 text-sm">{mhs.nim}</span>
                </div>
                <div className="flex justify-between items-center py-1.5 border-b border-slate-100">
                  <span className="text-slate-500 font-medium">Nama Lengkap:</span>
                  <span className="font-bold text-slate-900">{mhs.nama_lengkap}</span>
                </div>
                <div className="flex justify-between items-center py-1.5 border-b border-slate-100">
                  <span className="text-slate-500 font-medium">Program Studi:</span>
                  <span className="font-bold text-emerald-800">{mhs.program_studi?.nama_prodi || mhs.nama_prodi || '-'}</span>
                </div>
                <div className="flex justify-between items-center py-1.5">
                  <span className="text-slate-500 font-medium">Fakultas:</span>
                  <span className="font-semibold text-slate-700">FUADAH UIN Salatiga</span>
                </div>
              </div>
            </div>

            <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs space-y-4">
              <div className="flex items-center gap-2 border-b pb-3">
                <Building className="w-5 h-5 text-emerald-800" />
                <h3 className="font-extrabold text-slate-800 text-sm uppercase tracking-wider">Bimbingan & Status Skripsi</h3>
              </div>

              <div className="space-y-3">
                <div className="flex justify-between items-center py-1.5 border-b border-slate-100">
                  <span className="text-slate-500 font-medium">Dosen Pembimbing Utama:</span>
                  <span className="font-extrabold text-emerald-900 text-xs">
                    {mhs.pembimbing?.nama_gelar || mhs.dospem || 'Belum Di-plotting'}
                  </span>
                </div>
                <div className="flex justify-between items-center py-1.5 border-b border-slate-100">
                  <span className="text-slate-500 font-medium">Tahap Status Saat Ini:</span>
                  <span className="font-bold text-slate-900 bg-slate-100 px-2 py-0.5 rounded">
                    Tahap {mhs.step_tahap}: {mhs.status_detail}
                  </span>
                </div>
                <div className="flex justify-between items-center py-1.5">
                  <span className="text-slate-500 font-medium">Indikator Kelayakan Sempro:</span>
                  {eligibility?.is_layak ? (
                    <span className="font-extrabold text-emerald-800 bg-emerald-100 px-2.5 py-1 rounded-full border border-emerald-200">
                      ✓ Layak Maju Sempro (&ge; 8x ACC)
                    </span>
                  ) : (
                    <span className="font-bold text-amber-800 bg-amber-50 px-2.5 py-1 rounded-full border border-amber-200">
                      Belum Layak (&lt; 8x ACC)
                    </span>
                  )}
                </div>
              </div>
            </div>
          </div>

          <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs space-y-2">
            <h3 className="font-extrabold text-slate-800 text-xs uppercase tracking-wider text-emerald-800">Judul Proposal / Skripsi:</h3>
            <p className="text-slate-900 bg-slate-50 p-4 rounded-xl border border-slate-200 text-sm font-semibold leading-relaxed">
              {mhs.judul_skripsi || 'Judul skripsi belum diisi.'}
            </p>
          </div>
        </div>
      )}

      {/* TAB 2: DATA SKRIPSI (SAMPUL SAMPAI LAMPIRAN) */}
      {activeTab === 'naskah' && (
        <div className="space-y-6 text-xs">
          <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
            <div>
              <h3 className="font-black text-slate-800 text-base">Kelengkapan Document & Data Naskah Skripsi</h3>
              <p className="text-xs text-slate-500 mt-0.5">Struktur berkas draft naskah tugas akhir dari Sampul hingga Lampiran</p>
            </div>
            <div className="bg-emerald-50 text-emerald-900 font-bold px-3 py-1.5 rounded-xl border border-emerald-200 text-xs">
              Total {documentList.length} Bagian Terstruktur
            </div>
          </div>

          {/* List of Thesis Document Items */}
          <div className="grid grid-cols-1 gap-3">
            {documentList.map((doc) => (
              <div key={doc.id} className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 hover:border-emerald-500/50 transition-all">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-slate-100 flex items-center justify-center text-xl flex-shrink-0">
                    {doc.icon}
                  </div>
                  <div>
                    <div className="font-extrabold text-slate-900 text-sm flex items-center gap-2">
                      {doc.title}
                      <span className={`text-[10px] font-extrabold px-2 py-0.5 rounded-full ${
                        doc.status === 'ACC' ? 'bg-emerald-100 text-emerald-800 border border-emerald-200' : doc.status === 'REVISI' ? 'bg-amber-100 text-amber-800 border border-amber-200' : 'bg-slate-100 text-slate-600 border'
                      }`}>
                        {doc.status === 'ACC' ? '✓ Disetujui' : doc.status === 'REVISI' ? '✏ Perlu Revisi' : '📄 Draf/Belum ACC'}
                      </span>
                    </div>
                    <div className="flex items-center gap-3 text-[11px] text-slate-500 mt-1 font-mono">
                      <span className="flex items-center gap-1"><Paperclip className="w-3 h-3 text-slate-400" /> {doc.filename}</span>
                      <span>• diperbarui: {doc.updated}</span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-2 self-end sm:self-center">
                  <button
                    onClick={() => openDocEditModal(doc)}
                    className="flex items-center gap-1 px-3.5 py-2 bg-emerald-800 hover:bg-emerald-900 text-white font-bold text-xs rounded-xl shadow-xs transition-colors cursor-pointer"
                  >
                    <Upload className="w-3.5 h-3.5" /> Edit / Upload File
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 3: LOGBOOK DIGITAL & UPLOAD BUKTI */}
      {activeTab === 'logbook' && (
        <div className="space-y-6">
          {/* Eligibility & Header */}
          <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
            <div className="flex items-center gap-4">
              <div className={`w-12 h-12 rounded-2xl flex items-center justify-center font-bold ${
                eligibility?.is_layak ? 'bg-emerald-100 text-emerald-700' : 'bg-amber-100 text-amber-700'
              }`}>
                {eligibility?.is_layak ? <CheckCircle2 className="w-7 h-7" /> : <AlertCircle className="w-7 h-7" />}
              </div>
              <div>
                <div className="font-extrabold text-slate-800 text-sm">
                  Ringkasan Consultation Logbook: {eligibility?.total_acc || 0}x ACC
                </div>
                <div className="text-xs text-slate-500 mt-0.5">
                  {eligibility?.is_layak 
                    ? 'Mahasiswa telah memenuhi syarat minimal 8x ACC untuk mendaftar Seminar Proposal.' 
                    : `Membutuhkan ${8 - (eligibility?.total_acc || 0)}x bimbingan ACC lagi untuk memenuhi syarat Sempro.`}
                </div>
              </div>
            </div>

            <button
              onClick={() => setShowAddLogbook(!showAddLogbook)}
              className="flex items-center gap-2 px-4 py-2.5 bg-emerald-800 hover:bg-emerald-900 text-white font-bold text-xs rounded-xl shadow-md transition-all cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              {showAddLogbook ? 'Tutup Form Entri' : 'Tambah Logbook & Upload Bukti'}
            </button>
          </div>

          {logMsg && (
            <div className={`p-4 rounded-xl text-xs font-bold ${logMsg.type === 'success' ? 'bg-emerald-100 text-emerald-800' : 'bg-rose-100 text-rose-800'}`}>
              {logMsg.text}
            </div>
          )}

          {/* Form Create Logbook with File Upload */}
          {showAddLogbook && (
            <form onSubmit={handleAddLogbookSubmit} className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs space-y-4 text-xs">
              <h3 className="font-extrabold text-slate-800 text-sm">Input Catatan Logbook Bimbingan Baru</h3>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Tanggal Bimbingan</label>
                  <input 
                    type="date" 
                    value={logTanggal} 
                    onChange={e => setLogTanggal(e.target.value)} 
                    required 
                    className="w-full p-2.5 border rounded-xl" 
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Dosen Pembimbing</label>
                  <select 
                    value={logDosenId} 
                    onChange={e => setLogDosenId(e.target.value)} 
                    className="w-full p-2.5 border rounded-xl font-medium"
                  >
                    <option value="">-- Pilih Dosen --</option>
                    {dosens.map(d => (
                      <option key={d.id} value={d.id}>{d.nama_gelar}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Status Penilaian</label>
                  <select 
                    value={logStatus} 
                    onChange={e => setLogStatus(e.target.value)} 
                    className="w-full p-2.5 border rounded-xl font-bold text-slate-800"
                  >
                    <option value="ACC">✓ ACC (Disetujui)</option>
                    <option value="REVISI">✏ Perlu Revisi</option>
                    <option value="KONSULTASI_AWAL">💬 Konsultasi Awal</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Materi / Arahan Revisi Dosen</label>
                <textarea 
                  value={logCatatan} 
                  onChange={e => setLogCatatan(e.target.value)} 
                  rows="3" 
                  required 
                  className="w-full p-2.5 border rounded-xl" 
                  placeholder="Tuliskan catatan bimbingan..."
                />
              </div>

              {/* Upload Attachment File Section */}
              <div className="p-4 bg-slate-50 rounded-xl border border-slate-200 space-y-2">
                <label className="block text-xs font-bold text-slate-800 flex items-center gap-1.5">
                  <Upload className="w-4 h-4 text-emerald-700" /> Upload File Bukti Bimbingan / Draft Naskah (PDF/DOCX/JPG)
                </label>
                <input 
                  type="file" 
                  onChange={handleLogFileChange}
                  className="w-full text-xs text-slate-500 file:mr-4 file:py-2 file:px-4 file:rounded-xl file:border-0 file:text-xs file:font-bold file:bg-emerald-800 file:text-white hover:file:bg-emerald-900 cursor-pointer" 
                />
                <div className="text-[11px] text-slate-500">
                  {selectedLogFile ? `File terpilih: ${selectedLogFile.name}` : 'Atau masukkan nama file/link bukti di bawah jika file dihosting eksternal:'}
                </div>
                <input
                  type="text"
                  placeholder="Nama file lampiran (opsional)..."
                  value={logFileName}
                  onChange={e => setLogFileName(e.target.value)}
                  className="w-full p-2 bg-white border border-slate-200 rounded-lg text-xs"
                />
              </div>

              <button 
                type="submit" 
                className="w-full py-3 bg-emerald-800 text-white font-bold rounded-xl shadow-md hover:bg-emerald-900"
              >
                Simpan Logbook & Upload Bukti
              </button>
            </form>
          )}

          {/* Logbook History Table with Upload Attachment Preview */}
          <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
            <div className="p-4 bg-slate-50 border-b font-extrabold text-slate-800 text-xs">
              Riwayat Consultation Logbook Digital ({logbooks.length} Entri)
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="bg-slate-100/70 border-b border-slate-200 text-[11px] font-bold text-slate-600 uppercase tracking-wider">
                    <th className="py-3.5 px-4">Tanggal</th>
                    <th className="py-3.5 px-4">Dosen Pembimbing</th>
                    <th className="py-3.5 px-4">Catatan Bimbingan</th>
                    <th className="py-3.5 px-4">Lampiran Bukti / File Draf</th>
                    <th className="py-3.5 px-4 text-center">Status ACC</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {logbooks.length === 0 ? (
                    <tr>
                      <td colSpan="5" className="text-center py-10 text-slate-400 font-medium">
                        Belum ada catatan logbook bimbingan.
                      </td>
                    </tr>
                  ) : (
                    logbooks.map(log => (
                      <tr key={log.id} className="hover:bg-slate-50">
                        <td className="py-3.5 px-4 font-mono font-bold text-slate-700">{log.tanggal}</td>
                        <td className="py-3.5 px-4 font-bold text-slate-900">{log.dosen?.nama_gelar || 'Dosen Pembimbing'}</td>
                        <td className="py-3.5 px-4 text-slate-700 max-w-xs">{log.catatan}</td>
                        <td className="py-3.5 px-4">
                          {log.file_name || log.file_path ? (
                            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-slate-100 text-emerald-900 border border-slate-300 rounded-lg text-[11px] font-semibold">
                              <Paperclip className="w-3 h-3 text-emerald-700" />
                              {log.file_name || 'Bukti_Bimbingan.pdf'}
                            </span>
                          ) : (
                            <span className="text-slate-400 italic text-[11px]">Tanpa Lampiran</span>
                          )}
                        </td>
                        <td className="py-3.5 px-4 text-center">
                          {log.status === 'ACC' ? (
                            <span className="bg-emerald-100 text-emerald-800 border border-emerald-200 font-bold text-[10px] px-2.5 py-0.5 rounded-full">
                              ✓ ACC
                            </span>
                          ) : log.status === 'REVISI' ? (
                            <span className="bg-amber-100 text-amber-800 border border-amber-200 font-bold text-[10px] px-2.5 py-0.5 rounded-full">
                              ✏ Revisi
                            </span>
                          ) : (
                            <span className="bg-blue-100 text-blue-800 border border-blue-200 font-bold text-[10px] px-2.5 py-0.5 rounded-full">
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
        </div>
      )}

      {/* Modal Edit / Upload Document Item */}
      <Modal isOpen={showDocModal} onClose={() => setShowDocModal(false)} title={`Edit / Upload Berkas: ${selectedDocItem?.title || ''}`}>
        <form onSubmit={handleDocUpdate} className="space-y-4 text-xs">
          <div>
            <label className="block font-bold text-slate-700 mb-1">Status Verifikasi Naskah</label>
            <select value={docStatus} onChange={e => setDocStatus(e.target.value)} className="w-full p-2.5 border rounded-xl font-bold">
              <option value="ACC">🟢 ACC / Disetujui</option>
              <option value="REVISI">🟡 Perlu Revisi / Perbaikan</option>
              <option value="DRAFT">⚪ Draf / Belum Diperiksa</option>
            </select>
          </div>

          {/* Upload File Input Field */}
          <div className="p-4 bg-slate-50 rounded-xl border border-slate-200 space-y-2">
            <label className="block font-bold text-slate-800 flex items-center gap-1.5">
              <Upload className="w-4 h-4 text-emerald-700" /> Pilih File Berkas Naskah (PDF/DOCX/ZIP)
            </label>
            <input 
              type="file" 
              onChange={handleDocFileChange} 
              className="w-full text-xs text-slate-500 file:mr-4 file:py-2 file:px-4 file:rounded-xl file:border-0 file:text-xs file:font-bold file:bg-emerald-800 file:text-white hover:file:bg-emerald-900 cursor-pointer"
            />
            {selectedDocFile && (
              <div className="text-[11px] font-bold text-emerald-800">
                File baru terpilih: {selectedDocFile.name}
              </div>
            )}
          </div>

          <div>
            <label className="block font-bold text-slate-700 mb-1">Nama File / Label Dokumen</label>
            <input 
              type="text" 
              value={docFileName} 
              onChange={e => setDocFileName(e.target.value)} 
              required 
              className="w-full p-2.5 border rounded-xl font-mono" 
              placeholder="Contoh: Bab1_Pendahuluan_Final.pdf"
            />
          </div>

          <button type="submit" className="w-full py-3 bg-emerald-800 text-white font-bold rounded-xl shadow-md hover:bg-emerald-900">
            Simpan & Unggah Berkas Naskah
          </button>
        </form>
      </Modal>
    </div>
  );
}
