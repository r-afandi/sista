import React, { useState, useEffect } from 'react';
import { 
  Users, 
  BookOpenCheck, 
  CalendarCheck2, 
  Award, 
  GraduationCap, 
  Search, 
  Filter, 
  ChevronLeft, 
  ChevronRight,
  Eye,
  TrendingUp,
  BarChart3,
  CheckCircle2,
  Clock,
  BookOpen,
  ArrowRight,
  Sparkles,
  PieChart,
  Calendar
} from 'lucide-react';
import api from '../api';
import ActionMenu from '../components/ActionMenu';

export default function DashboardView({ onViewMahasiswaDetail, user }) {
  const isMahasiswa = user?.role === 'MAHASISWA';

  const [stats, setStats] = useState({ 
    total_mhs: 0, 
    bimbingan: 0, 
    sempro: 0, 
    munaqosah: 0, 
    yudisium: 0,
    step_counts: { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0, 6: 0, 7: 0, 8: 0 },
    prodi_comparison: [],
    angkatan_comparison: []
  });
  const [monitoring, setMonitoring] = useState([]);
  const [prodis, setProdis] = useState([]);
  const [selectedProdi, setSelectedProdi] = useState('ALL');
  const [selectedAngkatan, setSelectedAngkatan] = useState('ALL');
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [perPage, setPerPage] = useState(10);
  const [pagination, setPagination] = useState({ total: 0, total_pages: 1 });
  const [loading, setLoading] = useState(true);

  // For Mahasiswa Specific Infographic Data
  const [mhsSelfData, setMhsSelfData] = useState(null);

  useEffect(() => {
    fetchProdis();
  }, []);

  useEffect(() => {
    fetchData();
  }, [selectedProdi, selectedAngkatan, search, page, perPage]);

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
        api.get('/dashboard/stats', { params: { prodi_id: selectedProdi, angkatan: selectedAngkatan } }),
        api.get('/dashboard/monitoring', { params: { prodi_id: selectedProdi, angkatan: selectedAngkatan, search, page, per_page: perPage } })
      ]);
      if (statsRes.data.success) setStats(statsRes.data.data);
      if (monRes.data.success) {
        setMonitoring(monRes.data.data);
        setPagination(monRes.data.pagination);

        if (isMahasiswa && monRes.data.data.length > 0) {
          setMhsSelfData(monRes.data.data[0]);
        }
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const stepsMeta = [
    { step: 1, label: 'Pengajuan Judul', color: '#3b82f6', bgClass: 'bg-blue-500' },
    { step: 2, label: 'Plotting Dospem', color: '#6366f1', bgClass: 'bg-indigo-500' },
    { step: 3, label: 'Proses Bimbingan', color: '#a855f7', bgClass: 'bg-purple-500' },
    { step: 4, label: 'Seminar Proposal', color: '#f59e0b', bgClass: 'bg-amber-500' },
    { step: 5, label: 'ACC Skripsi Final', color: '#06b6d4', bgClass: 'bg-cyan-500' },
    { step: 6, label: 'Menunggu Sidang', color: '#14b8a6', bgClass: 'bg-teal-500' },
    { step: 7, label: 'Sidang Munaqosah', color: '#10b981', bgClass: 'bg-emerald-500' },
    { step: 8, label: 'Yudisium & Lulus', color: '#16a34a', bgClass: 'bg-green-600' },
  ];

  // If logged-in user is Mahasiswa, render Personal Infographic Dashboard
  if (isMahasiswa) {
    const currentStep = mhsSelfData ? mhsSelfData.step_tahap : 1;
    const progressPercent = Math.round((currentStep / 8) * 100);
    const accCount = mhsSelfData ? mhsSelfData.frekuensi_bimbingan : 0;
    const accPercent = Math.min(Math.round((accCount / 8) * 100), 100);

    return (
      <div className="space-y-6">
        {/* Hero Infographic Banner Mahasiswa */}
        <div className="bg-emerald-950 text-white rounded-3xl p-6 md:p-8 shadow-xl relative overflow-hidden flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
          <div className="space-y-3 z-10 max-w-2xl">
            <div className="inline-flex items-center gap-2 bg-emerald-800/80 text-emerald-200 text-xs font-extrabold px-3 py-1 rounded-full border border-emerald-600/50">
              <Sparkles className="w-3.5 h-3.5" />
              Dasbor Infografis Mahasiswa
            </div>
            <h1 className="text-2xl md:text-3xl font-black text-white tracking-tight">
              Selamat Datang, {user?.nama_lengkap}!
            </h1>
            <p className="text-emerald-200 text-xs md:text-sm leading-relaxed">
              "{mhsSelfData?.judul_skripsi || 'Judul Skripsi Belum Diisi'}"
            </p>
            <div className="flex flex-wrap items-center gap-3 pt-2 text-xs">
              <span className="font-mono bg-emerald-900 px-3 py-1 rounded-lg border border-emerald-700 font-bold">NIM: {user?.username}</span>
              <span className="bg-emerald-900 px-3 py-1 rounded-lg border border-emerald-700 font-bold">{user?.program_studi || 'PRODI'}</span>
            </div>
          </div>

          {/* Visual Progress Count */}
          <div className="bg-emerald-900/90 border border-emerald-700 p-5 rounded-2xl flex flex-col items-center justify-center min-w-[200px] shadow-inner text-center z-10">
            <div className="text-[11px] font-bold uppercase tracking-wider text-emerald-300">Capaian Progres Skripsi</div>
            <div className="text-4xl font-black text-white my-1">{progressPercent}%</div>
            <span className="text-xs text-emerald-200 font-extrabold mt-1">Tahap {currentStep} dari 8</span>
          </div>
        </div>

        {/* 8-Step Timeline Infographic Grid */}
        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs space-y-4">
          <div className="flex justify-between items-center border-b pb-4">
            <div>
              <h3 className="font-extrabold text-slate-800 text-base flex items-center gap-2">
                <BarChart3 className="w-5 h-5 text-emerald-800" />
                Infografis Alur 8 Tahap Skripsi
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">Gambaran posisi pencapaian alur tugas akhir Anda secara visual</p>
            </div>
            {mhsSelfData && (
              <button
                onClick={() => onViewMahasiswaDetail(mhsSelfData.id)}
                className="flex items-center gap-1.5 px-4 py-2 bg-emerald-800 hover:bg-emerald-900 text-white font-bold text-xs rounded-xl shadow-xs cursor-pointer"
              >
                Lihat Detail Naskah & Logbook <ArrowRight className="w-4 h-4" />
              </button>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3">
            {stepsMeta.map((s) => {
              const isCompleted = s.step < currentStep;
              const isCurrent = s.step === currentStep;

              return (
                <div
                  key={s.step}
                  className={`p-4 rounded-xl border flex flex-col justify-between space-y-2 transition-all ${
                    isCurrent
                      ? 'bg-emerald-50 border-emerald-500 ring-2 ring-emerald-600/30 shadow-xs'
                      : isCompleted
                      ? 'bg-slate-50 border-slate-200 opacity-90'
                      : 'bg-white border-slate-200 opacity-60'
                  }`}
                >
                  <div className="flex justify-between items-center">
                    <span className={`text-[10px] font-black uppercase px-2 py-0.5 rounded ${
                      isCurrent ? 'bg-emerald-800 text-white' : isCompleted ? 'bg-slate-700 text-white' : 'bg-slate-200 text-slate-600'
                    }`}>
                      Tahap {s.step}
                    </span>
                    {isCompleted && <CheckCircle2 className="w-4 h-4 text-emerald-600" />}
                    {isCurrent && <Clock className="w-4 h-4 text-emerald-800 animate-pulse" />}
                  </div>

                  <div className="font-extrabold text-slate-900 text-xs mt-1">{s.label}</div>

                  <div className="text-[10px] font-bold">
                    {isCompleted ? (
                      <span className="text-emerald-700">✓ Selesai</span>
                    ) : isCurrent ? (
                      <span className="text-emerald-900 font-black underline">🟡 Sedang Berjalan</span>
                    ) : (
                      <span className="text-slate-400">Belum Dicapai</span>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Infographic Cards: Consultation Logbook & Sempro Eligibility */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs space-y-4">
            <div className="flex justify-between items-center border-b pb-3">
              <h3 className="font-extrabold text-slate-800 text-sm">Metrik Logbook Bimbingan ACC</h3>
              <span className="text-xs font-bold text-emerald-800 bg-emerald-50 px-2.5 py-1 rounded-full border border-emerald-200">
                {accCount}/8 ACC
              </span>
            </div>

            <div className="space-y-3">
              <div className="flex justify-between items-center text-xs">
                <span className="text-slate-600 font-medium">Progres Persyaratan Sempro:</span>
                <span className="font-extrabold text-slate-900">{accPercent}%</span>
              </div>

              <p className="text-xs text-slate-500 italic">
                {accCount >= 8 
                  ? '✓ Selamat! Anda telah memenuhi minimal 8x ACC bimbingan dan layak mendaftar Seminar Proposal.' 
                  : `Kurang ${8 - accCount}x ACC logbook bimbingan lagi untuk mendaftar Seminar Proposal.`}
              </p>
            </div>
          </div>

          <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs flex flex-col justify-between space-y-4">
            <div>
              <h3 className="font-extrabold text-slate-800 text-sm border-b pb-3">Aksi Cepat Rincian Mahasiswa</h3>
              <p className="text-xs text-slate-600 mt-3 leading-relaxed">
                Akses halaman rincian lengkap untuk mengunggah berkas naskah skripsi (Sampul, Halaman Pengesahan, Bab 1-5, Lampiran) serta mengisi logbook bimbingan.
              </p>
            </div>

            {mhsSelfData && (
              <button
                onClick={() => onViewMahasiswaDetail(mhsSelfData.id)}
                className="w-full py-3 bg-emerald-800 hover:bg-emerald-900 text-white font-bold text-xs rounded-xl shadow-md transition-all cursor-pointer flex items-center justify-center gap-2"
              >
                <BookOpen className="w-4 h-4" /> Buka Detail Naskah & Logbook Digital
              </button>
            )}
          </div>
        </div>
      </div>
    );
  }

  // Admin / Prodi / Staf / Pembimbing Infographic Dashboard
  const totalMhsCount = stats.total_mhs || 1;

  // Donut Chart SVG Calculations
  const radius = 36;
  const circumference = 2 * Math.PI * radius; // ~226.2
  let accumulatedPercent = 0;

  const donutSegments = stepsMeta.map(s => {
    const count = stats.step_counts ? (stats.step_counts[s.step] || 0) : 0;
    const ratio = count / totalMhsCount;
    const strokeDasharray = `${ratio * circumference} ${circumference}`;
    const strokeDashoffset = -accumulatedPercent * circumference;
    accumulatedPercent += ratio;
    return {
      ...s,
      count,
      percent: Math.round(ratio * 100),
      strokeDasharray,
      strokeDashoffset
    };
  });

  return (
    <div className="space-y-6">
      {/* Top Banner */}
      <div className="bg-emerald-950 text-white rounded-2xl p-6 shadow-xl relative overflow-hidden flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <div className="inline-flex items-center gap-2 bg-emerald-900 text-emerald-300 text-xs font-bold px-3 py-1 rounded-full border border-emerald-700/60 mb-2">
            <TrendingUp className="w-3.5 h-3.5" />
            Dasbor Infografis Monitoring Real-Time
          </div>
          <h2 className="text-xl font-black tracking-tight text-white">Selamat Datang, {user?.nama_lengkap}!</h2>
          <p className="text-emerald-200 text-xs mt-1">Pemantauan Visual Donut Chart Infografis & Chart Perbandingan Tugas Akhir</p>
        </div>
        <div className="bg-emerald-900/90 backdrop-blur-md px-4 py-2 rounded-xl text-xs font-medium border border-emerald-700/60">
          Scope: <span className="font-bold text-white">{user?.program_studi || 'Semua Program Studi'}</span>
        </div>
      </div>

      {/* 5 Quick Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
        {/* Card 1: Total Mahasiswa TA */}
        <div className="bg-white p-4.5 rounded-2xl border border-slate-200 shadow-xs flex items-center gap-3">
          <div className="w-11 h-11 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center font-bold flex-shrink-0">
            <Users className="w-5 h-5" />
          </div>
          <div>
            <div className="text-2xl font-black text-slate-800">{stats.total_mhs}</div>
            <div className="text-[11px] font-bold text-slate-500 uppercase tracking-tight">Total Mhs TA</div>
          </div>
        </div>

        {/* Card 2: Bimbingan */}
        <div className="bg-white p-4.5 rounded-2xl border border-slate-200 shadow-xs flex items-center gap-3">
          <div className="w-11 h-11 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center font-bold flex-shrink-0">
            <BookOpenCheck className="w-5 h-5" />
          </div>
          <div>
            <div className="text-2xl font-black text-slate-800">{stats.bimbingan}</div>
            <div className="text-[11px] font-bold text-slate-500 uppercase tracking-tight">Bimbingan (1-3)</div>
          </div>
        </div>

        {/* Card 3: SEMPRO */}
        <div className="bg-white p-4.5 rounded-2xl border border-slate-200 shadow-xs flex items-center gap-3">
          <div className="w-11 h-11 rounded-xl bg-purple-50 text-purple-600 flex items-center justify-center font-bold flex-shrink-0">
            <CalendarCheck2 className="w-5 h-5" />
          </div>
          <div>
            <div className="text-2xl font-black text-slate-800">{stats.sempro}</div>
            <div className="text-[11px] font-bold text-slate-500 uppercase tracking-tight">SEMPRO (4-5)</div>
          </div>
        </div>

        {/* Card 4: Munaqosah */}
        <div className="bg-white p-4.5 rounded-2xl border border-slate-200 shadow-xs flex items-center gap-3">
          <div className="w-11 h-11 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center font-bold flex-shrink-0">
            <Award className="w-5 h-5" />
          </div>
          <div>
            <div className="text-2xl font-black text-slate-800">{stats.munaqosah}</div>
            <div className="text-[11px] font-bold text-slate-500 uppercase tracking-tight">Munaqosah (6-7)</div>
          </div>
        </div>

        {/* Card 5: Yudisium */}
        <div className="bg-white p-4.5 rounded-2xl border border-slate-200 shadow-xs flex items-center gap-3">
          <div className="w-11 h-11 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center font-bold flex-shrink-0">
            <GraduationCap className="w-5 h-5" />
          </div>
          <div>
            <div className="text-2xl font-black text-slate-800">{stats.yudisium}</div>
            <div className="text-[11px] font-bold text-slate-500 uppercase tracking-tight">Yudisium (8)</div>
          </div>
        </div>
      </div>

      {/* DONUT CHART INFOGRAFIS DISTRIBUSI 8 TAHAP */}
      <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs space-y-6">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2 border-b pb-4">
          <div>
            <h3 className="font-black text-slate-800 text-base flex items-center gap-2">
              <PieChart className="w-5 h-5 text-emerald-800" />
              Donut Chart Infografis Distribusi 8 Tahap Skripsi
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">Visualisasi komposisi persentase & jumlah mahasiswa pada tiap jenjang tahapan</p>
          </div>
          <span className="text-xs font-extrabold text-emerald-800 bg-emerald-50 px-3 py-1 rounded-full border border-emerald-200">
            Total {stats.total_mhs} Mahasiswa
          </span>
        </div>

        <div className="flex flex-col md:flex-row items-center justify-around gap-8">
          {/* SVG Donut Chart */}
          <div className="relative w-56 h-56 flex-shrink-0 flex items-center justify-center">
            <svg viewBox="0 0 100 100" className="w-full h-full transform -rotate-90">
              <circle
                cx="50"
                cy="50"
                r={radius}
                className="stroke-slate-100"
                strokeWidth="14"
                fill="transparent"
              />
              {donutSegments.map(seg => (
                <circle
                  key={seg.step}
                  cx="50"
                  cy="50"
                  r={radius}
                  stroke={seg.color}
                  strokeWidth="14"
                  fill="transparent"
                  strokeDasharray={seg.strokeDasharray}
                  strokeDashoffset={seg.strokeDashoffset}
                  className="transition-all duration-700 ease-out"
                />
              ))}
            </svg>

            {/* Donut Center Count */}
            <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
              <span className="text-3xl font-black text-slate-900 leading-none">{stats.total_mhs}</span>
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mt-1">Mahasiswa</span>
            </div>
          </div>

          {/* Donut Segment Legends with Student Count */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 flex-1 w-full max-w-xl">
            {donutSegments.map(seg => (
              <div key={seg.step} className="flex items-center justify-between p-3 rounded-xl border border-slate-100 bg-slate-50/60 hover:bg-slate-100/80 transition-colors">
                <div className="flex items-center gap-2.5 truncate">
                  <span className="w-3.5 h-3.5 rounded-full flex-shrink-0" style={{ backgroundColor: seg.color }}></span>
                  <div className="truncate">
                    <div className="text-[11px] font-extrabold text-slate-800 truncate">Tahap {seg.step}: {seg.label}</div>
                  </div>
                </div>
                <div className="text-right flex-shrink-0 ml-2">
                  <span className="text-xs font-black text-slate-900 block">{seg.count} Mhs</span>
                  <span className="text-[10px] font-bold text-slate-400">{seg.percent}%</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* CHART INFOGRAFIS PERBANDINGAN PRODI & ANGKATAN (DILENGKAPI TOOLBAR FILTER) */}
      <div className="space-y-4">
        {/* CHART SECTION FILTER BAR */}
        <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div className="flex items-center gap-2">
            <Filter className="w-4 h-4 text-emerald-800" />
            <span className="text-xs font-black text-slate-800 uppercase tracking-wider">Filter Chart Perbandingan:</span>
          </div>

          <div className="flex flex-wrap items-center gap-3 w-full sm:w-auto">
            {/* Filter Program Studi */}
            <div className="relative flex-1 sm:flex-initial">
              <select
                value={selectedProdi}
                onChange={(e) => { setSelectedProdi(e.target.value); setPage(1); }}
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-700 focus:ring-2 focus:ring-emerald-600 outline-none cursor-pointer"
              >
                <option value="ALL">🎓 Semua Program Studi</option>
                {prodis.map(p => (
                  <option key={p.id} value={p.id}>{p.kode} - {p.nama_prodi}</option>
                ))}
              </select>
            </div>

            {/* Filter Angkatan */}
            <div className="relative flex-1 sm:flex-initial">
              <select
                value={selectedAngkatan}
                onChange={(e) => { setSelectedAngkatan(e.target.value); setPage(1); }}
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-700 focus:ring-2 focus:ring-emerald-600 outline-none cursor-pointer"
              >
                <option value="ALL">📅 Semua Angkatan</option>
                <option value="2021">Angkatan 2021</option>
                <option value="2022">Angkatan 2022</option>
                <option value="2023">Angkatan 2023</option>
                <option value="2024">Angkatan 2024</option>
                <option value="2025">Angkatan 2025</option>
              </select>
            </div>
          </div>
        </div>

        {/* COMPARISON CHARTS GRID */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Chart 1: Perbandingan antar Program Studi */}
          <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs space-y-4">
            <div className="flex justify-between items-center border-b pb-3">
              <div>
                <h3 className="font-extrabold text-slate-800 text-sm flex items-center gap-2">
                  <BarChart3 className="w-4 h-4 text-emerald-800" />
                  Chart Perbandingan Progres antar Program Studi
                </h3>
                <p className="text-[11px] text-slate-500">Perbandingan jumlah total mhs & tingkat kelulusan per-Prodi</p>
              </div>
            </div>

            <div className="space-y-4 pt-1">
              {stats.prodi_comparison?.map((p) => {
                const maxProdiCount = Math.max(...(stats.prodi_comparison.map(item => item.total) || [1]), 1);
                const barPercent = Math.round((p.total / maxProdiCount) * 100);

                return (
                  <div key={p.id} className="space-y-1.5">
                    <div className="flex justify-between items-center text-xs">
                      <span className="font-extrabold text-slate-800">
                        {p.kode} — <span className="font-normal text-slate-600">{p.nama}</span>
                      </span>
                      <span className="font-mono font-bold text-emerald-800 bg-emerald-50 px-2 py-0.5 rounded text-[11px]">
                        {p.total} Mhs (Rata-rata Tahap {p.avg_step})
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Chart 2: Perbandingan antar Angkatan */}
          <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs space-y-4">
            <div className="flex justify-between items-center border-b pb-3">
              <div>
                <h3 className="font-extrabold text-slate-800 text-sm flex items-center gap-2">
                  <PieChart className="w-4 h-4 text-emerald-800" />
                  Chart Perbandingan Progres antar Angkatan
                </h3>
                <p className="text-[11px] text-slate-500">Jumlah distribusi mahasiswa aktif berdasarkan tahun angkatan (NIM)</p>
              </div>
            </div>

            <div className="space-y-4 pt-1">
              {stats.angkatan_comparison?.map((a) => {
                const maxAngkatanCount = Math.max(...(stats.angkatan_comparison.map(item => item.total) || [1]), 1);
                const barPercent = Math.round((a.total / maxAngkatanCount) * 100);

                return (
                  <div key={a.year} className="space-y-1.5">
                    <div className="flex justify-between items-center text-xs">
                      <span className="font-extrabold text-slate-800 flex items-center gap-1.5">
                        <Calendar className="w-3.5 h-3.5 text-slate-400" />
                        Angkatan {a.year}
                      </span>
                      <span className="font-mono font-bold text-blue-800 bg-blue-50 px-2 py-0.5 rounded text-[11px]">
                        {a.total} Mahasiswa
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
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
                <th className="py-3.5 px-4">NIM</th>
                <th className="py-3.5 px-4">Mahasiswa</th>
                <th className="py-3.5 px-4">Prodi</th>
                <th className="py-3.5 px-4">Dosen Pembimbing</th>
                <th className="py-3.5 px-4">Tahap Status</th>
                <th className="py-3.5 px-4 text-center">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-xs">
              {loading ? (
                <tr>
                  <td colSpan="6" className="text-center py-12 text-slate-400 font-medium">Memuat data monitoring...</td>
                </tr>
              ) : monitoring.length === 0 ? (
                <tr>
                  <td colSpan="6" className="text-center py-12 text-slate-400 font-medium">Tidak ada data ditemukan.</td>
                </tr>
              ) : (
                monitoring.map((item) => (
                  <tr key={item.id} className="hover:bg-slate-50/80 transition-colors">
                    <td className="py-3.5 px-4 font-mono font-bold text-slate-800">
                      {item.nim}
                    </td>
                    <td className="py-3.5 px-4 font-bold text-slate-900">
                      {item.nama_lengkap}
                      <div className="text-[11px] text-slate-400 font-normal truncate max-w-xs">{item.judul_skripsi}</div>
                    </td>
                    <td className="py-3.5 px-4 font-medium text-slate-600">
                      <span className="bg-slate-100 px-2 py-0.5 rounded font-mono text-[11px] font-bold text-slate-700">{item.kode_prodi}</span>
                    </td>
                    <td className="py-3.5 px-4 font-medium text-slate-700">{item.dospem}</td>
                    <td className="py-3.5 px-4 font-semibold text-slate-800 text-xs">
                      Tahap {item.step_tahap}: {item.status_detail}
                    </td>
                    <td className="py-3.5 px-4 text-center">
                      <ActionMenu
                        onDetail={() => onViewMahasiswaDetail(item.id)}
                        onDelete={async () => {
                          if (window.confirm(`Apakah Anda yakin ingin menghapus data monitoring mahasiswa ${item.nama_lengkap}?`)) {
                            try {
                              await api.delete(`/mahasiswa/${item.id}`);
                              fetchData();
                            } catch (e) {
                              alert('Gagal menghapus data.');
                            }
                          }
                        }}
                      />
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
              className="p-1.5 rounded-lg border border-slate-200 bg-white disabled:opacity-40 hover:bg-slate-100 cursor-pointer"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <span className="font-semibold text-slate-700">Halaman {page} dari {pagination.total_pages}</span>
            <button
              disabled={page >= pagination.total_pages}
              onClick={() => setPage(p => p + 1)}
              className="p-1.5 rounded-lg border border-slate-200 bg-white disabled:opacity-40 hover:bg-slate-100 cursor-pointer"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
