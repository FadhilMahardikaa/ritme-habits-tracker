# MyMomentum 4.1 — Kinetic Mobile Experience
Update dari Ritme 3.0 Vercel Ready. HTML/CSS/JS statis, tanpa framework/dependensi eksternal.

## Update project Vercel yang sudah ada (jangan buat project baru)
1. Ekspor cadangan JSON dari Pengaturan di setiap perangkat yang memiliki data.
2. Ekstrak ZIP.
3. Buka repository ritme-habits-tracker, branch main, folder Ritme_3.0_Vercel_Ready.
4. Upload index.html, style.css, app.js, README.md dan vercel.json untuk mengganti file lama.
5. PENTING: pertahankan apple-touch-icon.png yang sudah ada di folder GitHub itu. ZIP sumber 3.0 tidak berisi file gambar tersebut. Jangan hapus atau ganti nama folder, domain, atau logo.
6. Commit changes dan tunggu deployment Production di Vercel berstatus Ready.
7. Buka kembali MyMomentum dari iPhone dengan koneksi internet. Tutup lalu buka lagi jika versi lama masih tampil. Jangan hapus web app jika masih ada data yang belum dicadangkan.

## Perubahan 4.1
- Expanding label untuk tab aktif pada navigasi mobile; tab lain menjadi ikon dengan label aksesibel.
- Transisi halaman terarah, spring micro-interaction, centang menggambar garis, efek wave saat completion, grafik bertahap, sheet animasi dan toast.
- Animasi menghormati Reduce Motion; tidak mengubah data.

## Perubahan mobile
- Header sticky, floating tab bar transparan, safe area untuk notch dan home indicator.
- Ring progress, angka dan bar statistik animasi, efek centang, perpindahan halaman, filter dan kalender.
- Sheet tambah/edit dengan transisi masuk/keluar; tombol lebih besar; font form 16px.
- Pelacak mingguan berbentuk kartu di layar kecil; desktop tetap menggunakan tabel.
- Dukungan prefers-reduced-motion; tidak menggunakan animasi berkepanjangan.
- Identitas MyMomentum, tautan ikon iPhone existing, dan cache busting CSS/JS.
- Pengecekan pergantian hari saat aplikasi terlihat, termasuk bila dibiarkan terbuka.

## Data
KEY localStorage tetap ritme-habits-v1. Format cadangan dan penghitungan statistik tetap.
Penyimpanan tetap lokal per browser/web app. Tidak menambah database, cloud sync, notifikasi atau mode offline.
Haptic native tidak ditambahkan karena tidak dapat diandalkan pada Safari.
Uji di perangkat: checklist dan undo, ganti hari, riwayat, tambah/edit habit, tema, cadangan/pulihkan.
