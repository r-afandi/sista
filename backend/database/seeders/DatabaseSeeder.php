<?php

namespace Database\Seeders;

use App\Models\Dosen;
use App\Models\LogbookBimbingan;
use App\Models\Mahasiswa;
use App\Models\ProgramStudi;
use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class DatabaseSeeder extends Seeder
{
    public function run(): void
    {
        // 1. Program Studi
        $prodis = [
            ['kode' => 'AFI', 'nama_prodi' => 'Aqidah dan Filsafat Islam', 'prefix_nim' => '530502'],
            ['kode' => 'BSA', 'nama_prodi' => 'Bahasa dan Sastra Arab', 'prefix_nim' => '530402'],
            ['kode' => 'IAT', 'nama_prodi' => 'Ilmu Al-Qur\'an dan Tafsir', 'prefix_nim' => '530202'],
            ['kode' => 'IH',  'nama_prodi' => 'Ilmu Hadis', 'prefix_nim' => '530302'],
            ['kode' => 'SPI', 'nama_prodi' => 'Sejarah Peradaban Islam', 'prefix_nim' => '530102'],
        ];

        $createdProdis = [];
        foreach ($prodis as $p) {
            $createdProdis[$p['kode']] = ProgramStudi::create($p);
        }

        // 2. Admin Fakultas User
        User::create([
            'username' => 'admin',
            'password' => Hash::make('fuadah'),
            'role' => 'ADMIN_FAKULTAS',
            'prodi_id' => null,
            'nama_lengkap' => 'Administrator Fakultas FUADAH',
            'is_active' => true,
        ]);

        // Alternative admin credential
        User::create([
            'username' => '1975',
            'password' => Hash::make('fuadah'),
            'role' => 'ADMIN_FAKULTAS',
            'prodi_id' => null,
            'nama_lengkap' => 'Admin Fakultas (1975)',
            'is_active' => true,
        ]);

        // 3. Kaprodi & Staf Prodi Users
        User::create([
            'username' => 'kaprodi_afi',
            'password' => Hash::make('12345'),
            'role' => 'KAPRODI',
            'prodi_id' => $createdProdis['AFI']->id,
            'nama_lengkap' => 'Dr. H. Ahmad Afi, M.Ag (Kaprodi AFI)',
            'is_active' => true,
        ]);

        User::create([
            'username' => 'staf_hadis',
            'password' => Hash::make('12345'),
            'role' => 'STAF_PRODI',
            'prodi_id' => $createdProdis['IH']->id,
            'nama_lengkap' => 'Siti Hadis, S.Hum (Staf IH)',
            'is_active' => true,
        ]);

        // 4. Sample Dosen Records
        $dosensData = [
            ['nip' => '198001012005011001', 'nama_gelar' => 'Prof. Dr. H. M. Zuhri, M.Ag', 'kode_prodi' => 'AFI'],
            ['nip' => '198203152008042002', 'nama_gelar' => 'Dr. Hj. Nurul Huda, M.A', 'kode_prodi' => 'BSA'],
            ['nip' => '197906102006041003', 'nama_gelar' => 'Dr. Fathurrahman, M.Th.I', 'kode_prodi' => 'IAT'],
            ['nip' => '198509202010121004', 'nama_gelar' => 'M. Saiful Musyaffa, M.Ag', 'kode_prodi' => 'IH'],
            ['nip' => '198811052014022005', 'nama_gelar' => 'Dewi Sartika, M.Hum', 'kode_prodi' => 'SPI'],
        ];

        $createdDosens = [];
        foreach ($dosensData as $d) {
            $userDosen = User::create([
                'username' => $d['nip'],
                'password' => Hash::make('dosen123'),
                'role' => 'DOSEN',
                'prodi_id' => $createdProdis[$d['kode_prodi']]->id,
                'nama_lengkap' => $d['nama_gelar'],
                'is_active' => true,
            ]);

            $createdDosens[] = Dosen::create([
                'user_id' => $userDosen->id,
                'prodi_id' => $createdProdis[$d['kode_prodi']]->id,
                'nip' => $d['nip'],
                'nama_gelar' => $d['nama_gelar'],
            ]);
        }

        // 5. Sample Mahasiswa Records across stages
        $mhsData = [
            ['nim' => '53050221001', 'nama' => 'Ahmad Fauzi', 'kode_prodi' => 'AFI', 'step' => 1, 'status' => 'Pengajuan Judul Proposal', 'judul' => 'Pemikiran Filsafat Hermeneutika Ibnu Arabi'],
            ['nim' => '53040221002', 'nama' => 'Siti Nurhaliza', 'kode_prodi' => 'BSA', 'step' => 2, 'status' => 'Plotting Dosen Pembimbing Selesai', 'judul' => 'Analisis Semantik Lafadz Al- Hubb dalam Kitab Al-Aghani'],
            ['nim' => '53020221003', 'nama' => 'Muhammad Rizky', 'kode_prodi' => 'IAT', 'step' => 3, 'status' => 'Proses Bimbingan Skripsi', 'judul' => 'Penafsiran Ayat-Ayat Ekologi Menurut M. Quraish Shihab'],
            ['nim' => '53030221004', 'nama' => 'Nurul Latifah', 'kode_prodi' => 'IH', 'step' => 4, 'status' => 'Seminar Proposal (Sempro)', 'judul' => 'Kritik Sanad dan Matan Hadis tentang Kesehatan Mental'],
            ['nim' => '53010221005', 'nama' => 'Budi Santoso', 'kode_prodi' => 'SPI', 'step' => 5, 'status' => 'ACC Skripsi Final', 'judul' => 'Perkembangan Peradaban Islam di Demak Abad 16'],
            ['nim' => '53030221006', 'nama' => 'Rahmat Hidayat', 'kode_prodi' => 'IH', 'step' => 6, 'status' => 'Menunggu Ujian Munaqosah', 'judul' => 'Studi Komparatif Metode Takhrij Hadis Imam Al-Bukhari dan Muslim'],
            ['nim' => '53020221007', 'nama' => 'Dwi Astuti', 'kode_prodi' => 'IAT', 'step' => 7, 'status' => 'Sidang Munaqosah Selesai / Revisi Pasca-Sidang', 'judul' => 'Konsep Rahmatan Lil Alamin dalam Tafsir Al-Azhar Buya Hamka'],
            ['nim' => '53050221008', 'nama' => 'Eko Prasetyo', 'kode_prodi' => 'AFI', 'step' => 8, 'status' => 'Yudisium & Kelulusan', 'judul' => 'Epistemologi Tajdid Pemikiran Abduh'],
        ];

        foreach ($mhsData as $idx => $m) {
            $userMhs = User::create([
                'username' => $m['nim'],
                'password' => Hash::make('mhs123'),
                'role' => 'MAHASISWA',
                'prodi_id' => $createdProdis[$m['kode_prodi']]->id,
                'nama_lengkap' => $m['nama'],
                'is_active' => true,
            ]);

            $dospem = $createdDosens[$idx % count($createdDosens)];

            $mhs = Mahasiswa::create([
                'user_id' => $userMhs->id,
                'prodi_id' => $createdProdis[$m['kode_prodi']]->id,
                'nim' => $m['nim'],
                'nama_lengkap' => $m['nama'],
                'pembimbing_id' => $dospem->id,
                'judul_skripsi' => $m['judul'],
                'step_tahap' => $m['step'],
                'status_detail' => $m['status'],
            ]);

            // Add sample logbooks for students in step >= 3
            if ($m['step'] >= 3) {
                for ($l = 1; $l <= 8; $l++) {
                    LogbookBimbingan::create([
                        'mahasiswa_id' => $mhs->id,
                        'dosen_id' => $dospem->id,
                        'tanggal' => now()->subDays(40 - ($l * 4))->format('Y-m-d'),
                        'peran' => 'Dosen Pembimbing Utama',
                        'catatan' => "Bimbingan konsultasi Bab {$l} & perbaikan metodologi.",
                        'status' => 'ACC',
                    ]);
                }
            }
        }
    }
}
