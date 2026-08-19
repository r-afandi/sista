import React, { useState, useEffect } from 'react';
import { GitCommit, CheckCircle2, ChevronRight, User, AlertCircle, ArrowRight } from 'lucide-react';
import api from '../api';

export default function AlurSkripsiView({ user }) {
  const [mahasiswas, setMahasiswas] = useState([]);
  const [selectedMhs, setSelectedMhs] = useState(null);
  const [loading, setLoading] = useState(true);
  const [updateMsg, setUpdateMsg] = useState(null);

  const steps = [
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
    fetchMahasiswas();
  }, []);

  const fetchMahasiswas = async () => {
    setLoading(true);
    try {
      const res = await api.get('/mahasiswa?per_page=100');
      if (res.data.success) {
        setMahasiswas(res.data.data);
        if (res.data.data.length > 0) setSelectedMhs(res.data.data[0]);
      }
    } catch (e) { console.error(e); }
    finally { setLoading(false); }
  };

  const handleStepChange = async (targetStep) => {
    if (!selectedMhs) return;
    setUpdateMsg(null);
    try {
      const targetStepObj = steps.find(s => s.step === targetStep);
      const res = await api.put(`/mahasiswa/${selectedMhs.id}/step`, {
        step_tahap: targetStep,
        status_detail: targetStepObj.title,
      });
      if (res.data.success) {
        setUpdateMsg({ type: 'success', text: `Status tahapan ${selectedMhs.nama_lengkap} berhasil diubah ke Tahap ${targetStep}!` });
        setSelectedMhs({ ...selectedMhs, step_tahap: targetStep, status_detail: targetStepObj.title });
        fetchMahasiswas();
      }
    } catch (err) {
      setUpdateMsg({ type: 'error', text: 'Gagal mengubah status tahapan.' });
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h2 className="text-xl font-black text-slate-800 tracking-tight">Pelacakan Alur 8 Tahapan Skripsi Interaktif</h2>
          <p className="text-xs text-slate-500 mt-1">Visualisasi alur workflow skripsi dari Tahap 1 (Pengajuan Judul) hingga Tahap 8 (Yudisium)</p>
        </div>

        {/* Select Student Selector */}
        <div className="w-full md:w-80">
          <label className="block text-[11px] font-bold text-slate-500 uppercase tracking-wider mb-1">Pilih Mahasiswa:</label>
          <select
            value={selectedMhs?.id || ''}
            onChange={(e) => {
              const found = mahasiswas.find(m => m.id == e.target.value);
              setSelectedMhs(found);
              setUpdateMsg(null);
            }}
            className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-800 outline-none"
          >
            {mahasiswas.map(m => (
              <option key={m.id} value={m.id}>{m.nim} - {m.nama_lengkap} (Tahap {m.step_tahap})</option>
            ))}
          </select>
        </div>
      </div>

      {selectedMhs && (
        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs space-y-6">
          {/* Selected Student Meta */}
          <div className="p-4 bg-emerald-950 text-white rounded-xl flex flex-col md:flex-row justify-between items-start md:items-center gap-3">
            <div>
              <div className="text-xs text-emerald-300 font-medium">Mahasiswa Terpilih:</div>
              <div className="text-base font-black text-white">{selectedMhs.nama_lengkap} <span className="font-mono text-emerald-300 text-xs font-normal">({selectedMhs.nim})</span></div>
              <div className="text-xs text-emerald-200 mt-0.5 max-w-xl truncate">{selectedMhs.judul_skripsi}</div>
            </div>
            <div className="bg-emerald-800 px-3.5 py-1.5 rounded-lg text-xs font-extrabold border border-emerald-700 text-emerald-100">
              Posisi Saat Ini: Tahap {selectedMhs.step_tahap} dari 8
            </div>
          </div>

          {updateMsg && (
            <div className={`p-3 rounded-xl text-xs font-bold ${updateMsg.type === 'success' ? 'bg-emerald-100 text-emerald-800' : 'bg-rose-100 text-rose-800'}`}>
              {updateMsg.text}
            </div>
          )}

          {/* Stepper Pipeline Cards Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {steps.map((item) => {
              const isCurrent = selectedMhs.step_tahap === item.step;
              const isCompleted = selectedMhs.step_tahap > item.step;

              return (
                <div
                  key={item.step}
                  onClick={() => handleStepChange(item.step)}
                  className={`p-4 rounded-xl border transition-all cursor-pointer relative flex flex-col justify-between ${
                    isCurrent
                      ? 'bg-emerald-50 border-emerald-600 shadow-md ring-2 ring-emerald-500/20'
                      : isCompleted
                      ? 'bg-slate-50 border-slate-300 hover:bg-slate-100'
                      : 'bg-white border-slate-200 opacity-60 hover:opacity-100'
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <span className={`w-7 h-7 rounded-full flex items-center justify-center font-bold text-xs ${
                        isCompleted ? 'bg-emerald-700 text-white' : isCurrent ? 'bg-emerald-800 text-white' : 'bg-slate-200 text-slate-600'
                      }`}>
                        {isCompleted ? <CheckCircle2 className="w-4 h-4" /> : item.step}
                      </span>
                      <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Tahap {item.step}</span>
                    </div>
                    <h4 className="font-extrabold text-slate-900 text-xs tracking-tight">{item.title}</h4>
                    <p className="text-[11px] text-slate-500 mt-1 leading-snug">{item.desc}</p>
                  </div>

                  <div className="mt-4 pt-2 border-t border-slate-100 flex items-center justify-between text-[11px] font-semibold">
                    {isCurrent ? (
                      <span className="text-emerald-800 font-extrabold flex items-center gap-1">✓ Berlangsung</span>
                    ) : isCompleted ? (
                      <span className="text-emerald-700">✓ Selesai</span>
                    ) : (
                      <span className="text-slate-400">Pindah ke tahap ini &rarr;</span>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
