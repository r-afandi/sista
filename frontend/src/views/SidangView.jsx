import React, { useState, useEffect } from 'react';
import { 
  Calendar as CalendarIcon, 
  Plus, 
  ChevronLeft, 
  ChevronRight,
  Filter,
  X,
  Clock,
  MapPin,
  CheckCircle2,
  CalendarCheck,
  Edit3
} from 'lucide-react';
import api from '../api';
import Modal from '../components/Modal';

export default function SidangView({ user }) {
  const todayStr = new Date().toISOString().split('T')[0];
  const [filterType, setFilterType] = useState('ALL'); // 'ALL' | 'SEMPRO' | 'MUNAQOSAH'
  const [selectedDate, setSelectedDate] = useState(todayStr); // Default to TODAY'S DATE
  const [semproList, setSemproList] = useState([]);
  const [munaqosahList, setMunaqosahList] = useState([]);
  const [mahasiswas, setMahasiswas] = useState([]);
  const [dosens, setDosens] = useState([]);
  const [loading, setLoading] = useState(true);

  // Calendar State
  const [currentDate, setCurrentDate] = useState(new Date());

  // Scheduling Modal
  const [showScheduleModal, setShowScheduleModal] = useState(false);
  const [scheduleType, setScheduleType] = useState('SEMPRO'); // 'SEMPRO' | 'MUNAQOSAH'
  const [mahasiswaId, setMahasiswaId] = useState('');
  const [tanggal, setTanggal] = useState(todayStr);
  const [jamRuang, setJamRuang] = useState('09:00 WIB / Ruang Sidang 201');
  const [ketuaId, setKetuaId] = useState('');
  const [sekretarisId, setSekretarisId] = useState('');
  const [penguji1Id, setPenguji1Id] = useState('');
  const [penguji2Id, setPenguji2Id] = useState('');
  const [formMsg, setFormMsg] = useState(null);

  // Munaqosah Score Modal
  const [showNilaiModal, setShowNilaiModal] = useState(false);
  const [selectedMunaqosah, setSelectedMunaqosah] = useState(null);
  const [nilaiAngka, setNilaiAngka] = useState('85.00');
  const [nilaiHuruf, setNilaiHuruf] = useState('A');

  useEffect(() => {
    fetchMeta();
    fetchAllSidangs();
  }, []);

  const fetchMeta = async () => {
    try {
      const [mRes, dRes] = await Promise.all([
        api.get('/mahasiswa?per_page=100'),
        api.get('/dosen?per_page=100')
      ]);
      if (mRes.data.success) {
        setMahasiswas(mRes.data.data);
        if (mRes.data.data.length > 0) setMahasiswaId(mRes.data.data[0].id);
      }
      if (dRes.data.success && dRes.data.data.length >= 2) {
        const dList = dRes.data.data;
        setDosens(dList);
        setPenguji1Id(dList[0].id);
        setPenguji2Id(dList[1].id);
        if (dList.length >= 4) {
          setKetuaId(dList[2].id);
          setSekretarisId(dList[3].id);
        }
      }
    } catch (e) {
      console.error(e);
    }
  };

  const fetchAllSidangs = async () => {
    setLoading(true);
    try {
      const [semRes, munRes] = await Promise.all([
        api.get('/seminar-proposal'),
        api.get('/sidang-munaqosah')
      ]);
      if (semRes.data.success) setSemproList(semRes.data.data);
      if (munRes.data.success) setMunaqosahList(munRes.data.data);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const handleScheduleSubmit = async (e) => {
    e.preventDefault();
    setFormMsg(null);
    try {
      const isSempro = scheduleType === 'SEMPRO';
      const endpoint = isSempro ? '/seminar-proposal' : '/sidang-munaqosah';

      const payload = {
        mahasiswa_id: mahasiswaId,
        tanggal,
        jam_ruang: jamRuang,
        penguji1_id: penguji1Id,
        penguji2_id: penguji2Id,
      };

      if (!isSempro) {
        payload.ketua_id = ketuaId;
        payload.sekretaris_id = sekretarisId;
      }

      const res = await api.post(endpoint, payload);

      if (res.data.success) {
        setFormMsg({ 
          type: 'success', 
          text: `Jadwal ${isSempro ? 'Seminar Proposal' : 'Sidang Munaqosah'} berhasil dibuat!` 
        });
        fetchAllSidangs();
        setTimeout(() => setShowScheduleModal(false), 1200);
      }
    } catch (err) {
      setFormMsg({ type: 'error', text: err.response?.data?.message || 'Gagal menjadwalkan.' });
    }
  };

  const openNilaiModal = (sdg) => {
    setSelectedMunaqosah(sdg);
    setNilaiAngka(sdg.nilai_angka || '85.00');
    setNilaiHuruf(sdg.nilai_huruf || 'A');
    setFormMsg(null);
    setShowNilaiModal(true);
  };

  const handleSaveNilai = async (e) => {
    e.preventDefault();
    if (!selectedMunaqosah) return;
    setFormMsg(null);
    try {
      const res = await api.put(`/sidang-munaqosah/${selectedMunaqosah.id}/nilai`, {
        nilai_angka: nilaiAngka,
        nilai_huruf: nilaiHuruf,
        status: 'SELESAI',
      });
      if (res.data.success) {
        setFormMsg({ type: 'success', text: 'Nilai Sidang Munaqosah berhasil disimpan!' });
        fetchAllSidangs();
        setTimeout(() => setShowNilaiModal(false), 1200);
      }
    } catch (err) {
      setFormMsg({ type: 'error', text: 'Gagal menyimpan nilai.' });
    }
  };

  // Combining both Sempro & Munaqosah for unified timeline & calendar
  const combinedAllSidangs = [
    ...semproList.map(s => ({ ...s, session_type: 'SEMPRO' })),
    ...munaqosahList.map(m => ({ ...m, session_type: 'MUNAQOSAH' }))
  ].sort((a, b) => new Date(a.tanggal) - new Date(b.tanggal));

  // Filter by Type & Filter by Selected Date
  const filteredSidangs = combinedAllSidangs.filter(s => {
    if (filterType === 'SEMPRO' && s.session_type !== 'SEMPRO') return false;
    if (filterType === 'MUNAQOSAH' && s.session_type !== 'MUNAQOSAH') return false;
    if (selectedDate && s.tanggal !== selectedDate) return false;
    return true;
  });

  // Calendar Helpers
  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();

  const monthNames = [
    'Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni',
    'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'
  ];

  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const firstDayOfWeek = new Date(year, month, 1).getDay();

  const prevMonth = () => setCurrentDate(new Date(year, month - 1, 1));
  const nextMonth = () => setCurrentDate(new Date(year, month + 1, 1));

  // Calendar dates matrix
  const calendarDays = [];
  for (let i = 0; i < firstDayOfWeek; i++) {
    calendarDays.push(null);
  }
  for (let day = 1; day <= daysInMonth; day++) {
    const formattedDate = `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
    const eventsOnDay = combinedAllSidangs.filter(s => s.tanggal === formattedDate);
    const hasSempro = eventsOnDay.some(e => e.session_type === 'SEMPRO');
    const hasMunaqosah = eventsOnDay.some(e => e.session_type === 'MUNAQOSAH');
    calendarDays.push({ 
      day, 
      formattedDate, 
      events: eventsOnDay,
      hasSempro,
      hasMunaqosah
    });
  }

  const handleDateClick = (formattedDate) => {
    if (selectedDate === formattedDate) {
      setSelectedDate(null); // toggle off
    } else {
      setSelectedDate(formattedDate);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="text-xl font-black text-slate-800 tracking-tight">Kalender Sidang SIATA</h2>
            <span className="bg-emerald-100 text-emerald-800 text-xs font-extrabold px-2.5 py-0.5 rounded-full border border-emerald-200">
              Per-Tanggal Hari Ini
            </span>
          </div>
          <p className="text-xs text-slate-500 mt-1">Hanya menampilkan agenda sidang sesuai tanggal terpilih (default: hari ini) agar tidak menumpuk</p>
        </div>

        <button
          onClick={() => { setFormMsg(null); setShowScheduleModal(true); }}
          className="flex items-center gap-2 px-4 py-2.5 bg-emerald-800 hover:bg-emerald-900 text-white text-xs font-bold rounded-xl shadow-md transition-all cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          Jadwalkan Ujian / Sidang
        </button>
      </div>

      {/* KALENDER SIDANG SIATA */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
        {/* Calendar Header Controls */}
        <div className="p-4 bg-emerald-950 text-white flex flex-col sm:flex-row justify-between items-center gap-3">
          <div className="flex items-center gap-3">
            <CalendarIcon className="w-5 h-5 text-emerald-300" />
            <h3 className="font-extrabold text-base tracking-wide text-white">
              Kalender Sidang — {monthNames[month]} {year}
            </h3>
          </div>

          <div className="flex items-center gap-2">
            <button 
              onClick={prevMonth}
              className="p-1.5 rounded-lg bg-emerald-900 hover:bg-emerald-800 text-white border border-emerald-700 cursor-pointer"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <span className="text-xs font-bold text-emerald-200 px-2">{monthNames[month]} {year}</span>
            <button 
              onClick={nextMonth}
              className="p-1.5 rounded-lg bg-emerald-900 hover:bg-emerald-800 text-white border border-emerald-700 cursor-pointer"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Instructions & Legend */}
        <div className="px-5 py-3 bg-slate-50 border-b border-slate-200 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 text-xs font-semibold text-slate-600">
          <div className="flex items-center gap-3">
            <span className="text-emerald-900 font-extrabold bg-emerald-100 px-2.5 py-0.5 rounded text-[11px]">
              💡 Klik Tanggal Untuk Melihat Agenda Tanggal Tersebut
            </span>
          </div>

          <div className="flex items-center gap-4 text-slate-600 text-xs">
            <span className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-blue-600"></span>
              <span className="text-blue-700 font-bold text-[11px]">Sempro</span>
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-600"></span>
              <span className="text-emerald-800 font-bold text-[11px]">Munaqosah</span>
            </span>
          </div>
        </div>

        {/* Clean Calendar Grid */}
        <div className="p-3 sm:p-5">
          <div className="grid grid-cols-7 gap-1 sm:gap-2 text-center mb-3 font-bold text-[10px] sm:text-xs text-slate-500 uppercase tracking-wider">
            <div className="text-rose-500">Ming</div>
            <div>Sen</div>
            <div>Sel</div>
            <div>Rab</div>
            <div>Kam</div>
            <div>Jum</div>
            <div>Sab</div>
          </div>

          <div className="grid grid-cols-7 gap-1 sm:gap-2">
            {calendarDays.map((cell, idx) => {
              if (!cell) {
                return <div key={`empty-${idx}`} className="h-12 sm:h-16 bg-slate-50/30 rounded-xl border border-slate-100"></div>;
              }

              const isToday = cell.formattedDate === todayStr;
              const isSelected = selectedDate === cell.formattedDate;
              const hasEvents = cell.events.length > 0;

              return (
                <div
                  key={cell.formattedDate}
                  onClick={() => handleDateClick(cell.formattedDate)}
                  className={`h-12 sm:h-16 p-1 sm:p-2 rounded-xl border flex flex-col justify-between items-center transition-all cursor-pointer relative ${
                    isSelected
                      ? 'bg-emerald-900 text-white border-emerald-950 ring-2 ring-emerald-600 shadow-md transform scale-[1.03]'
                      : isToday
                      ? 'bg-emerald-50 border-emerald-400 font-bold text-emerald-950 hover:bg-emerald-100'
                      : hasEvents
                      ? 'bg-white border-slate-300 hover:border-emerald-600 hover:bg-slate-50 shadow-2xs'
                      : 'bg-white border-slate-200 hover:bg-slate-50 opacity-80'
                  }`}
                >
                  <span className={`text-xs font-black ${
                    isSelected ? 'text-white' : isToday ? 'text-emerald-900 font-extrabold' : 'text-slate-800'
                  }`}>
                    {cell.day}
                  </span>

                  {hasEvents && (
                    <div className="flex items-center justify-center gap-1 my-0.5">
                      {cell.hasSempro && (
                        <span className={`w-2 h-2 rounded-full ${isSelected ? 'bg-blue-300' : 'bg-blue-600 animate-pulse'}`} title="Seminar Proposal"></span>
                      )}
                      {cell.hasMunaqosah && (
                        <span className={`w-2 h-2 rounded-full ${isSelected ? 'bg-emerald-300' : 'bg-emerald-600 animate-pulse'}`} title="Sidang Munaqosah"></span>
                      )}
                      <span className={`text-[9px] font-black px-1.5 py-0.2 rounded-full ${
                        isSelected ? 'bg-emerald-800 text-white' : 'bg-slate-100 text-slate-800 border border-slate-300'
                      }`}>
                        {cell.events.length} Sesi
                      </span>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Agenda Filter & Active Date Banner */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 bg-white p-5 rounded-2xl border border-slate-200 shadow-xs">
        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={() => setFilterType('ALL')}
            className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
              filterType === 'ALL'
                ? 'bg-emerald-800 text-white shadow-xs'
                : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
            }`}
          >
            Semua Tipe ({combinedAllSidangs.length})
          </button>

          <button
            onClick={() => setFilterType('SEMPRO')}
            className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
              filterType === 'SEMPRO'
                ? 'bg-blue-600 text-white shadow-xs'
                : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
            }`}
          >
            Seminar Proposal ({semproList.length})
          </button>

          <button
            onClick={() => setFilterType('MUNAQOSAH')}
            className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
              filterType === 'MUNAQOSAH'
                ? 'bg-emerald-700 text-white shadow-xs'
                : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
            }`}
          >
            Sidang Munaqosah ({munaqosahList.length})
          </button>
        </div>

        {selectedDate ? (
          <div className="flex items-center gap-2 bg-emerald-50 border border-emerald-300 px-3.5 py-1.5 rounded-xl text-xs text-emerald-900 font-bold">
            <CalendarCheck className="w-4 h-4 text-emerald-700" />
            <span>Filter Tanggal: <span className="underline">{selectedDate === todayStr ? `Hari Ini (${selectedDate})` : selectedDate}</span></span>
            <button
              onClick={() => setSelectedDate(null)}
              className="ml-1 p-0.5 rounded-md hover:bg-emerald-200 text-emerald-800 cursor-pointer"
              title="Lihat Semua Agenda Tanggal"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        ) : (
          <button
            onClick={() => setSelectedDate(todayStr)}
            className="text-xs text-emerald-800 font-bold bg-emerald-50 px-3 py-1.5 rounded-xl border border-emerald-200 hover:bg-emerald-100"
          >
            📅 Filter ke Tanggal Hari Ini ({todayStr})
          </button>
        )}
      </div>

      {/* LIST AGENDA SIDANG (FILTERED BY SELECTED DATE) */}
      <div className="space-y-4">
        {loading ? (
          <div className="bg-white p-12 text-center text-slate-400 text-xs font-medium rounded-2xl border">
            Memuat agenda kalender sidang...
          </div>
        ) : filteredSidangs.length === 0 ? (
          <div className="bg-white p-12 text-center text-slate-400 text-xs font-medium rounded-2xl border space-y-2">
            <div className="text-slate-600 font-bold text-sm">Tidak ada agenda sidang pada tanggal ini.</div>
            <p className="text-slate-400 text-xs">
              {selectedDate 
                ? `Tidak ada sidang terdaftar pada tanggal ${selectedDate}.` 
                : 'Belum ada jadwal sidang terdaftar.'}
            </p>
            {selectedDate && (
              <button 
                onClick={() => setSelectedDate(null)}
                className="mt-2 px-3 py-1.5 bg-emerald-800 text-white font-bold rounded-lg text-xs cursor-pointer"
              >
                Lihat Semua Tanggal
              </button>
            )}
          </div>
        ) : (
          filteredSidangs.map((item) => {
            const isSempro = item.session_type === 'SEMPRO';

            return (
              <div key={`${item.session_type}-${item.id}`} className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
                {/* Header Card Bar */}
                <div className={`p-5 text-white flex flex-col md:flex-row justify-between items-start md:items-center gap-4 ${
                  isSempro ? 'bg-slate-900' : 'bg-emerald-950'
                }`}>
                  <div>
                    <div className="flex items-center gap-2">
                      <span className={`text-[10px] font-extrabold uppercase px-2 py-0.5 rounded ${
                        isSempro ? 'bg-blue-600 text-white' : 'bg-emerald-600 text-white'
                      }`}>
                        {isSempro ? 'SEMINAR PROPOSAL' : 'SIDANG MUNAQOSAH'}
                      </span>
                      <span className="text-xs text-slate-300 font-medium">{item.status}</span>
                    </div>

                    <h3 className="text-base font-black text-white mt-1">
                      {item.mahasiswa?.nama_lengkap} <span className="font-mono text-xs font-normal text-slate-300">({item.mahasiswa?.nim})</span>
                    </h3>
                    <p className="text-xs text-slate-300 mt-1 max-w-2xl">{item.mahasiswa?.judul_skripsi}</p>
                  </div>

                  <div className="flex items-center gap-3">
                    <div className="bg-slate-800/80 px-4 py-2 rounded-xl text-right text-xs font-medium border border-slate-700">
                      <div className="text-emerald-300 font-bold">{item.tanggal}</div>
                      <div className="text-slate-300">{item.jam_ruang}</div>
                    </div>

                    {!isSempro && (
                      <div className="bg-white text-slate-900 p-2.5 rounded-xl border font-bold text-center min-w-[75px]">
                        <div className="text-[9px] text-slate-400 uppercase tracking-wider">Nilai</div>
                        <div className="text-base font-black text-emerald-800">{item.nilai_huruf || '-'}</div>
                        <button 
                          onClick={() => openNilaiModal(item)} 
                          className="text-[9px] text-blue-600 hover:underline block font-semibold cursor-pointer"
                        >
                          Edit Nilai
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Schedule Modal */}
      <Modal isOpen={showScheduleModal} onClose={() => setShowScheduleModal(false)} title="Penjadwalan Kalender Sidang">
        {formMsg && <div className={`p-3 rounded-xl mb-4 text-xs font-bold ${formMsg.type === 'success' ? 'bg-emerald-100 text-emerald-800' : 'bg-rose-100 text-rose-800'}`}>{formMsg.text}</div>}
        <form onSubmit={handleScheduleSubmit} className="space-y-4 text-xs">
          <div>
            <label className="block font-bold text-slate-700 mb-1">Tipe Sidang</label>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setScheduleType('SEMPRO')}
                className={`py-2 px-3 rounded-xl font-bold border transition-colors cursor-pointer ${
                  scheduleType === 'SEMPRO' ? 'bg-blue-600 text-white border-blue-600' : 'bg-slate-50 border-slate-200 text-slate-700'
                }`}
              >
                Seminar Proposal (Sempro)
              </button>
              <button
                type="button"
                onClick={() => setScheduleType('MUNAQOSAH')}
                className={`py-2 px-3 rounded-xl font-bold border transition-colors cursor-pointer ${
                  scheduleType === 'MUNAQOSAH' ? 'bg-emerald-700 text-white border-emerald-700' : 'bg-slate-50 border-slate-200 text-slate-700'
                }`}
              >
                Sidang Munaqosah
              </button>
            </div>
          </div>

          <div>
            <label className="block font-bold text-slate-700 mb-1">Mahasiswa Peserta</label>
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

          {/* Examiners Inputs */}
          <div className="space-y-3 pt-2 border-t">
            <h4 className="font-bold text-slate-800">
              {scheduleType === 'SEMPRO' ? 'Dewan Penguji Sempro (2 Dosen Penguji):' : 'Majelis Sidang Munaqosah (4 Dewan Penguji):'}
            </h4>

            {scheduleType === 'MUNAQOSAH' && (
              <>
                <div>
                  <label className="block text-[11px] font-semibold text-slate-600">Ketua Sidang Munaqosah</label>
                  <select value={ketuaId} onChange={e => setKetuaId(e.target.value)} className="w-full p-2 border rounded-xl">
                    {dosens.map(d => <option key={d.id} value={d.id}>{d.nama_gelar}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-slate-600">Sekretaris Sidang</label>
                  <select value={sekretarisId} onChange={e => setSekretarisId(e.target.value)} className="w-full p-2 border rounded-xl">
                    {dosens.map(d => <option key={d.id} value={d.id}>{d.nama_gelar}</option>)}
                  </select>
                </div>
              </>
            )}

            <div>
              <label className="block text-[11px] font-semibold text-slate-600">Penguji Utama I</label>
              <select value={penguji1Id} onChange={e => setPenguji1Id(e.target.value)} className="w-full p-2 border rounded-xl">
                {dosens.map(d => <option key={d.id} value={d.id}>{d.nama_gelar}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-[11px] font-semibold text-slate-600">Penguji Utama II</label>
              <select value={penguji2Id} onChange={e => setPenguji2Id(e.target.value)} className="w-full p-2 border rounded-xl">
                {dosens.map(d => <option key={d.id} value={d.id}>{d.nama_gelar}</option>)}
              </select>
            </div>
          </div>

          <button type="submit" className="w-full py-3 bg-emerald-800 text-white font-bold rounded-xl shadow-md">Simpan Jadwal Sidang</button>
        </form>
      </Modal>

      {/* Nilai Munaqosah Modal */}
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
    </div>
  );
}
