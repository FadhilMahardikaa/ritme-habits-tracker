# Ritme 3.0 — Personal Habit Journal

Aplikasi web statis (HTML, CSS, JavaScript). Tidak memerlukan backend, database, atau variabel environment. Tanpa dependensi eksternal.

## Jalankan lokal
Ekstrak ZIP, lalu buka index.html di browser. Untuk lingkungan localhost, jalankan:
```sh
python -m http.server 8000
```
Buka http://localhost:8000.

## Deploy GitHub + Vercel
1. Buat repository GitHub baru.
2. Unggah seluruh isi ZIP ke root repository (bukan ZIP-nya).
3. Buka Vercel, pilih Add New > Project dan impor repository.
4. Pastikan Framework Preset: Other, Root Directory: ./, Build Command dan Install Command kosong, Output Directory: .
5. Klik Deploy. Konfigurasi vercel.json sudah disertakan.

## Data dan pergantian hari
Data tersimpan melalui LocalStorage pada browser dan domain yang sama. Untuk migrasi dari website lama, buka Pengaturan, ekspor cadangan JSON, lalu impor di alamat Vercel. Nama awal netral dan bisa diubah pada profil. Saat berganti tanggal, buka ulang halaman atau klik Hari ini. Riwayat sebelumnya tidak dihapus.
