# 📐 BLUEPRINT & SPESIFIKASI SISTEM (SRS)
## SITAS – Sistem Informasi Tugas Akhir dan Skripsi
**Dokumen Panduan Teknis Pembuatan Ulang (Rebuild Specification)**

> Dokumen ini dirancang sebagai acuan arsitektur (*framework-agnostic*) untuk membangun kembali sistem SITAS secara modular, scalable, dan terstandarisasi, baik untuk backend (misal: Laravel, Express/NestJS, Go/Gin, Django/FastAPI, Spring Boot) maupun frontend (misal: React, Vue 3, Next.js, Nuxt, Svelte, Tailwind CSS, dsb).

---

## 📑 DAFTAR ISI
1. [Ringkasan Eksekutif & Ruang Lingkup](#1-ringkasan-eksekutif--ruang-lingkup)
2. [Aktor & Matriks Hak Akses (RBAC)](#2-aktor--matriks-hak-akses-rbac)
3. [Perancangan Basis Data (Database Schema & ERD)](#3-perancangan-basis-data-database-schema--erd)
4. [Aturan Bisnis & Mesin State (Business Logic & State Machine)](#4-aturan-bisnis--mesin-state-business-logic--state-machine)
5. [Spesifikasi RESTful API](#5-spesifikasi-restful-api)
6. [Spesifikasi Frontend & Komponen UI](#6-spesifikasi-frontend--komponen-ui)
7. [Integrasi Eksternal (Excel & Google Sheets)](#7-integrasi-eksternal-excel--google-sheets)
8. [Persyaratan Keamanan & Non-Fungsional](#8-persyaratan-keamanan--non-fungsional)
9. [Panduan Tahapan Pengerjaan (Implementation Checklist)](#9-panduan-tahapan-pengerjaan-implementation-checklist)

---

## 1. Ringkasan Eksekutif & Ruang Lingkup

### 1.1 Tujuan Sistem
SITAS bertujuan untuk mendigitalkan dan mengotomatisasi siklus operasional tugas akhir/skripsi di tingkat fakultas dan program studi, meliputi:
* Pengelolaan master data dosen dan mahasiswa.
* Pelacakan 8 tahapan progres skripsi secara transparan.
* Pencatatan logbook bimbingan digital dengan syarat minimal konsultasi.
* Penjadwalan seminar proposal dan sidang munaqosah beserta dewan penguji.
* Lembar kontrol dan matriks revisi naskah pasca-seminar dan pasca-sidang.

### 1.2 Lingkup Program Studi (Data Domain)
| ID | Nama Program Studi | Kode Prefix NIM |
| :--- | :--- | :--- |
| `AFI` | Aqidah dan Filsafat Islam | `530502` |
| `BSA` | Bahasa dan Sastra Arab | `530402` |
| `IAT` | Ilmu Al-Qur'an dan Tafsir | `530202` |
| `IH` | Ilmu Hadis | `530302` |
| `SPI` | Sejarah Peradaban Islam | `530102` |

---

## 2. Aktor & Matriks Hak Akses (RBAC)

Sistem menggunakan kontrol akses berbasis peran (*Role-Based Access Control*) dengan pembatasan data (*data scoping*) pada tingkat Program Studi.

### 2.1 Matriks Peran & Izin (Permission Matrix)

| Modul / Fitur | Admin Fakultas | Kaprodi | Staf Prodi | Dosen Pembimbing / Penguji | Mahasiswa |
| :--- | :---: | :---: | :---: | :---: | :---: |
| **Cakupan Data (Scope)** | *Semua Prodi* | *Prodi Sendiri* | *Prodi Sendiri* | *Mahasiswa Bimbingan/Ujian* | *Data Pribadi* |
| **Dashboard Global** | Full CRUD | Read Only | Read Only | Read (Khusus mhs bimbingan) | Read (Pribadi) |
| **Manajemen Dosen** | Full CRUD | Read Only | Full CRUD (Prodi) | Read Only | Read Only |
| **Manajemen Mahasiswa** | Full CRUD | Read Only | Full CRUD (Prodi) | Read (Mahasiswa bimbingan) | Read / Edit Profil |
| **Plotting Dospem** | Ya | Ya (Prodi) | Ya (Prodi) | Tidak | Tidak |
| **Ubah Tahapan Alur** | Ya | Ya (Prodi) | Ya (Prodi) | Ya (Tahap 3 & 5) | Tidak |
| **Input Logbook** | Ya | Tidak | Tidak | Tidak | Ya |
| **Validasi / ACC Logbook**| Ya | Tidak | Tidak | Ya (Dospem) | Tidak |
| **Jadwal Sempro** | Full CRUD | Full CRUD (Prodi)| Full CRUD (Prodi)| Read Only | Read Only |
| **Input Revisi Sempro**| Full CRUD | Tidak | Tidak | Ya (Jika terdaftar penguji) | Read Only |
| **Jadwal Munaqosah** | Full CRUD | Full CRUD (Prodi)| Full CRUD (Prodi)| Read Only | Read Only |
| **Input Revisi Munaqosah**| Full CRUD| Tidak | Tidak | Ya (Jika terdaftar penguji) | Read Only |
| **Manajemen Pengguna**| Full CRUD | Tidak | Tidak | Tidak | Tidak |

---

## 3. Perancangan Basis Data (Database Schema & ERD)

Berikut adalah struktur tabel relasional (RDBMS) yang direkomendasikan.

```mermaid
erDiagram
    PROGRAM_STUDI ||--o{ USERS : "memiliki"
    PROGRAM_STUDI ||--o{ DOSEN : "memiliki"
    PROGRAM_STUDI ||--o{ MAHASISWA : "memiliki"
    USERS ||--o| DOSEN : "terhubung"
    USERS ||--o| MAHASISWA : "terhubung"
    DOSEN ||--o{ MAHASISWA : "membimbing"
    MAHASISWA ||--o{ LOGBOOK_BIMBINGAN : "memiliki"
    DOSEN ||--o{ LOGBOOK_BIMBINGAN : "menilai"
    MAHASISWA ||--o{ SEMINAR_PROPOSAL : "menjalani"
    SEMINAR_PROPOSAL ||--o{ REVISI_SEMPRO : "memiliki catatan"
    DOSEN ||--o{ REVISI_SEMPRO : "mengisi revisi"
    MAHASISWA ||--o{ SIDANG_MUNAQOSAH : "menjalani"
    SIDANG_MUNAQOSAH ||--o{ REVISI_MUNAQOSAH : "memiliki catatan"
    DOSEN ||--o{ REVISI_MUNAQOSAH : "mengisi revisi"
```

### 3.1 Detail Tabel

#### A. Tabel `program_studi`
| Field | Tipe Data | Keterangan |
| :--- | :--- | :--- |
| `id` | INT (PK, Auto) | Primary Key |
| `kode` | VARCHAR(10) (Unique) | Contoh: `AFI`, `BSA`, `IAT`, `IH`, `SPI` |
| `nama_prodi` | VARCHAR(100) | Nama lengkap program studi |
| `prefix_nim` | VARCHAR(10) | Prefix NIM (misal: `530302`) |
| `fakultas` | VARCHAR(100) | `Fakultas Ushuluddin, Adab, dan Humaniora` |

#### B. Tabel `users`
| Field | Tipe Data | Keterangan |
| :--- | :--- | :--- |
| `id` | BIGINT (PK, Auto) | Primary Key |
| `username` | VARCHAR(50) (Unique) | Username / NIP / NIM |
| `password_hash`| VARCHAR(255) | Hash bcrypt / argon2 |
| `role` | ENUM | `ADMIN_FAKULTAS`, `KAPRODI`, `STAF_PRODI`, `DOSEN`, `MAHASISWA` |
| `prodi_id` | INT (FK, Nullable) | Null jika Admin Fakultas |
| `nama_lengkap` | VARCHAR(150) | Nama lengkap pengguna |
| `is_active` | BOOLEAN | Default: `true` |
| `created_at` | TIMESTAMP | Waktu pembuatan |
| `updated_at` | TIMESTAMP | Waktu pembaruan |

#### C. Tabel `dosen`
| Field | Tipe Data | Keterangan |
| :--- | :--- | :--- |
| `id` | BIGINT (PK, Auto) | Primary Key |
| `user_id` | BIGINT (FK, Nullable)| Relasi ke tabel `users` jika dosen punya akun |
| `prodi_id` | INT (FK) | Relasi ke `program_studi` |
| `nip` | VARCHAR(30) (Unique) | Nomor Induk Pegawai / NIDN |
| `nama_gelar` | VARCHAR(150) | Nama lengkap dengan gelar akademik |
| `created_at` | TIMESTAMP | Waktu dibuat |

#### D. Tabel `mahasiswa`
| Field | Tipe Data | Keterangan |
| :--- | :--- | :--- |
| `id` | BIGINT (PK, Auto) | Primary Key |
| `user_id` | BIGINT (FK, Nullable)| Relasi ke tabel `users` |
| `prodi_id` | INT (FK) | Relasi ke `program_studi` |
| `nim` | VARCHAR(25) (Unique) | Nomor Induk Mahasiswa |
| `nama_lengkap` | VARCHAR(150) | Nama lengkap mahasiswa |
| `pembimbing_id`| BIGINT (FK, Nullable)| Relasi ke tabel `dosen` (Dospem Utama) |
| `judul_skripsi`| TEXT | Judul proposal / tugas akhir |
| `step_tahap` | INT (Default: 1) | Nilai 1 s/d 8 |
| `status_detail`| VARCHAR(100) | Keterangan singkat tahapan |
| `created_at` | TIMESTAMP | Waktu pendaftaran |

#### E. Tabel `logbook_bimbingan`
| Field | Tipe Data | Keterangan |
| :--- | :--- | :--- |
| `id` | BIGINT (PK, Auto) | Primary Key |
| `mahasiswa_id` | BIGINT (FK) | Relasi ke `mahasiswa` |
| `dosen_id` | BIGINT (FK) | Dosen yang membimbing |
| `tanggal` | DATE | Tanggal konsultasi |
| `peran` | VARCHAR(50) | Misal: `Dosen Pembimbing Utama` |
| `catatan` | TEXT | Materi bimbingan / arahan revisi |
| `status` | ENUM | `ACC`, `REVISI`, `KONSULTASI_AWAL` |
| `created_at` | TIMESTAMP | Waktu submit |

#### F. Tabel `seminar_proposal`
| Field | Tipe Data | Keterangan |
| :--- | :--- | :--- |
| `id` | BIGINT (PK, Auto) | Primary Key |
| `mahasiswa_id` | BIGINT (FK) | Relasi ke `mahasiswa` |
| `tanggal` | DATE | Tanggal seminar |
| `jam_ruang` | VARCHAR(100) | Contoh: `09:00 WIB / Ruang Seminar 201` |
| `ketua_id` | BIGINT (FK) | Relasi ke `dosen` |
| `sekretaris_id`| BIGINT (FK) | Relasi ke `dosen` |
| `penguji1_id` | BIGINT (FK) | Relasi ke `dosen` |
| `penguji2_id` | BIGINT (FK) | Relasi ke `dosen` |
| `status` | ENUM | `MENDATANG`, `BERLANGSUNG`, `SELESAI`, `BATAL` |
| `created_at` | TIMESTAMP | Waktu penjadwalan |

#### G. Tabel `revisi_sempro`
| Field | Tipe Data | Keterangan |
| :--- | :--- | :--- |
| `id` | BIGINT (PK, Auto) | Primary Key |
| `seminar_id` | BIGINT (FK) | Relasi ke `seminar_proposal` |
| `mahasiswa_id` | BIGINT (FK) | Relasi ke `mahasiswa` |
| `dosen_id` | BIGINT (FK) | Relasi ke `dosen` penguji |
| `peran_penguji`| ENUM | `KETUA`, `SEKRETARIS`, `PENGUJI_1`, `PENGUJI_2` |
| `catatan` | TEXT | Poin revisi proposal |
| `status` | ENUM | `PENDING`, `PROSES`, `ACC` |
| `deadline` | DATE (Nullable) | Batas waktu penyelesaian revisi |
| `updated_at` | TIMESTAMP | Waktu status diubah |

#### H. Tabel `sidang_munaqosah`
| Field | Tipe Data | Keterangan |
| :--- | :--- | :--- |
| `id` | BIGINT (PK, Auto) | Primary Key |
| `mahasiswa_id` | BIGINT (FK) | Relasi ke `mahasiswa` |
| `tanggal` | DATE | Tanggal ujian munaqosah |
| `jam_ruang` | VARCHAR(100) | Contoh: `13:00 WIB / Ruang Munaqosyah Utama` |
| `ketua_id` | BIGINT (FK) | Relasi ke `dosen` |
| `sekretaris_id`| BIGINT (FK) | Relasi ke `dosen` |
| `penguji1_id` | BIGINT (FK) | Relasi ke `dosen` |
| `penguji2_id` | BIGINT (FK) | Relasi ke `dosen` |
| `status` | ENUM | `MENDATANG`, `BERLANGSUNG`, `SELESAI`, `BATAL` |
| `nilai_angka` | DECIMAL(5,2) (Null)| Nilai hasil sidang |
| `nilai_huruf` | VARCHAR(3) (Null) | Grade nilai (`A`, `A-`, `B+`, dll) |

#### I. Tabel `revisi_munaqosah`
| Field | Tipe Data | Keterangan |
| :--- | :--- | :--- |
| `id` | BIGINT (PK, Auto) | Primary Key |
| `sidang_id` | BIGINT (FK) | Relasi ke `sidang_munaqosah` |
| `mahasiswa_id` | BIGINT (FK) | Relasi ke `mahasiswa` |
| `dosen_id` | BIGINT (FK) | Relasi ke `dosen` penguji |
| `peran_penguji`| ENUM | `KETUA`, `SEKRETARIS`, `PENGUJI_1`, `PENGUJI_2` |
| `catatan` | TEXT | Poin revisi skripsi final |
| `status` | ENUM | `PENDING`, `PROSES`, `ACC` |
| `deadline` | DATE (Nullable) | Batas waktu revisi |
| `updated_at` | TIMESTAMP | Waktu update |

---

## 4. Aturan Bisnis & Mesin State (Business Logic & State Machine)

### 4.1 State Machine 8 Tahapan Skripsi
```text
[1. Pengajuan Judul] 
       │
       ▼ (Aksi: Admin/Prodi memilih Dospem)
[2. Plotting Dospem] 
       │
       ▼ (Syarat: Logbook bimbingan mulai diisi)
[3. Proses Bimbingan] 
       │
       ▼ (Syarat: Minimal logbook >= 8x bernilai ACC & Dospem menyetujui)
[4. Seminar Proposal] 
       │
       ▼ (Syarat: Ke-4 Penguji Sempro telah memberikan status ACC Revisi)
[5. ACC Skripsi Final] 
       │
       ▼ (Syarat: Dokumen lengkap & mendaftar munaqosah)
[6. Menunggu Ujian Munaqosah] 
       │
       ▼ (Aksi: Pelaksanaan Sidang Munaqosah Selesai)
[7. Sidang Selesai / Revisi Pasca-Sidang] 
       │
       ▼ (Syarat: Seluruh 4 penguji munaqosah memberikan ACC Revisi)
[8. Yudisium & Kelulusan]
```

### 4.2 Validasi Kunci
1. **Validasi Kelayakan Sempro/Munaqosah**: Query count `logbook_bimbingan` dengan status `ACC` pada mahasiswa bersangkutan harus `>= 8`.
2. **Validasi Status Yudisium**: Mahasiswa tidak dapat berpindah ke `Tahap 8` jika masih ada `revisi_munaqosah` dengan status `PENDING` atau `PROSES`.
3. **Format NIM Otomatis**: Ketika prodi dipilih, sistem harus menyarankan NIM dengan format: `{prefix_nim} + {5 digit urutan}`.

---

## 5. Spesifikasi RESTful API

Semua endpoint mengembalikan respon JSON standar:
```json
{
  "success": true,
  "message": "Deskripsi pesan",
  "data": {},
  "pagination": {
    "total": 100,
    "page": 1,
    "per_page": 10,
    "total_pages": 10
  }
}
```

### 5.1 Autentikasi & Akun
* `POST /api/v1/auth/login`
  * **Body**: `{ "username": "admin", "password": "..." }`
  * **Response**: Token JWT + Data User Role & Scope Prodi.
* `GET /api/v1/auth/me` (Mendapatkan info profil login aktif)
* `POST /api/v1/auth/logout`
* `PUT /api/v1/auth/change-password`
  * **Body**: `{ "old_password": "...", "new_password": "..." }`
* `POST /api/v1/users` (Khusus Admin Fakultas - Buat akun baru)
  * **Body**: `{ "username": "...", "password": "...", "role": "...", "prodi_id": 1 }`

### 5.2 Dashboard & Statistik
* `GET /api/v1/dashboard/stats?prodi_id=ALL`
  * **Output**: `{ "total_mhs": 120, "bimbingan": 45, "menunggu_sidang": 12, "selesai": 63 }`
* `GET /api/v1/dashboard/monitoring?prodi_id=ALL&page=1&per_page=10`
  * **Output**: List mahasiswa lengkap dengan progres tahap, logbook count, dospem, dan status kelayakan.

### 5.3 Modul Dosen
* `GET /api/v1/dosen?prodi_id=ALL&page=1&per_page=10`
* `POST /api/v1/dosen` (Input Dosen Manual)
* `GET /api/v1/dosen/{id}/mahasiswa` (List mahasiswa bimbingan dosen tertentu)
* `POST /api/v1/dosen/import-excel` (Upload multipart file `.xlsx`)
* `POST /api/v1/dosen/sync-sheets` (Body: `{ "sheet_csv_url": "..." }`)

### 5.4 Modul Mahasiswa & Alur Skripsi
* `GET /api/v1/mahasiswa?prodi_id=ALL&page=1&per_page=10`
* `POST /api/v1/mahasiswa`
* `GET /api/v1/mahasiswa/{id}`
* `PUT /api/v1/mahasiswa/{id}/plotting-dospem`
  * **Body**: `{ "dosen_id": 5 }`
* `PUT /api/v1/mahasiswa/{id}/step`
  * **Body**: `{ "step_tahap": 4, "status_detail": "Seminar Proposal" }`
* `DELETE /api/v1/mahasiswa/{id}`
* `POST /api/v1/mahasiswa/import-excel`

### 5.5 Modul Logbook Bimbingan
* `GET /api/v1/logbook?mahasiswa_id=ALL&prodi_id=ALL&page=1`
* `POST /api/v1/logbook`
  * **Body**: `{ "mahasiswa_id": 1, "tanggal": "2026-08-15", "catatan": "...", "status": "ACC", "peran": "Dosen Pembimbing Utama" }`
* `PUT /api/v1/logbook/{id}`
* `DELETE /api/v1/logbook/{id}`

### 5.6 Modul Seminar Proposal & Revisi
* `GET /api/v1/seminar-proposal?prodi_id=ALL&page=1`
* `POST /api/v1/seminar-proposal`
  * **Body**: `{ "mahasiswa_id": 1, "tanggal": "2026-08-25", "jam_ruang": "09:00 WIB / R.201", "ketua_id": 2, "sekretaris_id": 4, "penguji1_id": 3, "penguji2_id": 1 }`
* `GET /api/v1/seminar-proposal/{id}/revisi`
* `POST /api/v1/seminar-proposal/{id}/revisi`
  * **Body**: `{ "dosen_id": 2, "peran_penguji": "KETUA", "status": "ACC", "catatan": "Perbaiki bab 1", "deadline": "2026-08-30" }`

### 5.7 Modul Sidang Munaqosah & Revisi
* `GET /api/v1/sidang-munaqosah?prodi_id=ALL&page=1`
* `POST /api/v1/sidang-munaqosah`
  * **Body**: `{ "mahasiswa_id": 1, "tanggal": "2026-09-10", "jam_ruang": "13:00 WIB / Aula Utama", "ketua_id": 1, "sekretaris_id": 2, "penguji1_id": 5, "penguji2_id": 6 }`
* `POST /api/v1/sidang-munaqosah/{id}/revisi`
  * **Body**: `{ "dosen_id": 1, "peran_penguji": "KETUA", "status": "PROSES", "catatan": "Daftar pustaka APA style", "deadline": "2026-09-20" }`

---

## 6. Spesifikasi Frontend & Komponen UI

### 6.1 Desain & Skema Warna (Design Tokens)
* **Primary Brand Green**: `#176b57` (Hijau Khas Kampus Islam / UIN)
* **Primary Hover / Light Accent**: `#e8f5f0`
* **Secondary Blue**: `#2b7fff` / `#3b82f6` (Aksi, Info, Sempro)
* **Warning / Alert Yellow**: `#eab308` / `#fef3c7` (Revisi, Dalam Proses)
* **Success Green**: `#15803d` / `#dcfce7` (ACC, Selesai, Layak)
* **Danger Red**: `#d9534f` / `#fee2e2` (Hapus, Batal, Ditolak)
* **Neutral Background**: `#f5f7fb`
* **Card & Panel Background**: `#ffffff` dengan border `#e6eaf0`
* **Font Family**: Inter, Roboto, atau System-UI sans-serif

### 6.2 Hirarki Struktur Halaman & Komponen
```text
AppLayout
├── SidebarNavigation (Fixed Left)
│   ├── Logo & Brand (UIN Salatiga)
│   └── NavigationMenuItems (Dashboard, Dosen, Mahasiswa, Alur, Logbook, Sempro, Revisi Sempro, Munaqosah, Revisi Munaqosah, Pengaturan)
├── TopbarHeader (Top Right)
│   ├── CurrentUserBadge (Nama & Role + Scope Prodi)
│   └── LogoutButton
└── MainContentArea (Dynamic Routed Views)
    ├── View: Dashboard Utama (Cards Statistic + Live Monitoring Table + Dynamic Pagination)
    ├── View: Dosen Pembimbing (Google Sheets Form Sync + Excel Import/Export + Manual Form + List & Detail Modal)
    ├── View: Mahasiswa (Excel / Sheet Sync + Auto NIM Generator Form + Table + Edit Pembimbing Modal)
    ├── View: Alur Skripsi (Interactive Stepper Grid + Progress Bar + Step Clicker)
    ├── View: Logbook Bimbingan (Entry Form + Filter Prodi/Mhs + Status Badge)
    ├── View: Seminar Proposal (Scheduling Form + Tim Penguji + Jadwal Table)
    ├── View: Revisi Seminar Proposal (Card Matrix Kontrol 4 Penguji)
    ├── View: Sidang Munaqosah (Scheduling Form + Dewan Penguji + Tabel Sidang)
    ├── View: Revisi Skripsi / Munaqosah (Card Matrix Kontrol Pasca-Sidang + Deadline)
    └── View: Pengaturan (Admin Password Update + User Management Role Generator)
```

---

## 7. Integrasi Eksternal (Excel & Google Sheets)

### 7.1 Import / Export Microsoft Excel
* **Format Kolom Excel Mahasiswa**:
  `NIM | Nama Mahasiswa | Program Studi | Dosen Pembimbing | Judul Skripsi`
* **Format Kolom Excel Dosen**:
  `No | NIP | Nama Dosen & Gelar | Program Studi`
* **Validasi**:
  * Skip baris kosong.
  * Sanitasi string dan pemotongan spasi berlebih (*trim*).
  * Validasi duplikasi NIM/NIP sebelum melakukan insert ke database.

### 7.2 Integrasi Google Sheets (GForm Live CSV)
* Endpoint menerima URL publik Google Sheets yang telah di-publish sebagai CSV (`output=csv`).
* Server atau client mem-parse CSV stream, memvalidasi header kolom, dan melakukan batch insert / upsert ke database.

---

## 8. Persyaratan Keamanan & Non-Fungsional

1. **Autentikasi & Otorisasi**:
   * Simpan password menggunakan algoritma hashing standar industri (`bcrypt` dengan salt cost min 10 atau `Argon2id`).
   * Gunakan stateless JWT atau Secure HTTP-only Cookie untuk sesi autentikasi.
2. **Perlindungan Data**:
   * Menerapkan sanitasi input dan prepared statement / ORM untuk mencegah SQL Injection.
   * XSS Protection pada seluruh formulir isian (catatan revisi & judul skripsi).
3. **CORS & Rate Limiting**:
   * Batasi origin API hanya untuk domain frontend yang diizinkan.
   * Terapkan rate limiter pada endpoint `/api/v1/auth/login` untuk mencegah serangan brute-force.
4. **Responsivitas**:
   * Layout responsif untuk desktop dan tablet (min. lebar breakpoint 768px).

---

## 9. Panduan Tahapan Pengerjaan (Implementation Checklist)

Gunakan daftar centang (*checklist*) ini saat membangun sistem:

### Fase 1: Backend & Database
- [ ] Buat database dan jalankan migrasi tabel (`program_studi`, `users`, `dosen`, `mahasiswa`, `logbook_bimbingan`, `seminar_proposal`, `revisi_sempro`, `sidang_munaqosah`, `revisi_munaqosah`).
- [ ] Buat seeder awal untuk 5 program studi dan akun Superadmin.
- [ ] Implementasikan modul autentikasi (Login, Register User, Me, Change Password).
- [ ] Buat Middleware otorisasi (RBAC & Prodi Scope filtering).
- [ ] Bangun CRUD REST API untuk Mahasiswa, Dosen, Logbook, Sempro, dan Munaqosah.
- [ ] Implementasikan parser Excel dan parser Google Sheets CSV.

### Fase 2: Frontend UI & State Management
- [ ] Siapkan framework frontend dan routing aplikasi.
- [ ] Konfigurasikan sistem tema dan warna dasar (UIN Green theme).
- [ ] Buat komponen global: `AppLayout`, `Sidebar`, `Topbar`, `DataTable`, `PaginationController`, `ModalOverlay`, `BadgeStatus`.
- [ ] Implementasikan Auth Store / State untuk menyimpan token, user role, dan scope prodi.
- [ ] Bangun halaman **Dashboard** dengan kartu metrik dan filter prodi.
- [ ] Bangun halaman **Dosen** (Tabel, Modal Mahasiswa Bimbingan, Upload Excel, Sync GSheet).
- [ ] Bangun halaman **Mahasiswa** (Form Auto NIM, Tabel, Edit Dospem).
- [ ] Bangun halaman **Alur Skripsi** (Interactive Stepper 8 Tahapan).
- [ ] Bangun halaman **Logbook Bimbingan** & kalkulasi kelayakan bimbingan min. 8x.
- [ ] Bangun halaman **Seminar Proposal** & **Revisi Sempro**.
- [ ] Bangun halaman **Sidang Munaqosah** & **Revisi Munaqosah**.
- [ ] Bangun halaman **Pengaturan Pengguna**.

### Fase 3: Integrasi, Pengujian, & Deployment
- [ ] Hubungkan frontend dengan REST API backend.
- [ ] Uji coba login untuk masing-masing 5 role (Admin, Kaprodi, Staf, Dosen, Mahasiswa).
- [ ] Uji coba skenario state transition (Tahap 1 hingga Tahap 8).
- [ ] Uji coba impor data Excel besar (>500 baris) dan pastikan pagination berjalan lancar.
- [ ] Lakukan deployment ke server produksi / hosting pilihan Anda.
