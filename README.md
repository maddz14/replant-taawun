# REPLANT-TA’AWUN

Prototipe berbahasa Indonesia untuk latihan pekebun dan pengurus Koperasi Desa Merah Putih. Aplikasi memakai data rekaan dari skenario PRD 3.0, tahap A. Semua peran dijalankan bergantian di satu peramban. Aplikasi ini hanya menyimulasikan akun, pengiriman, dan transaksi. Gunakan nama rekaan dan dokumen contoh.

## Membuka prototipe

Ekstrak paket dan buka **REPLANT-TAAWUN.html** di peramban modern. Berkas ini memuat aplikasi, huruf, ilustrasi, video, takarir, dan transkrip. Jika perangkat membatasi berkas HTML lokal, gunakan pratinjau web atau jalankan versi web dari kode sumber. Versi web menyimpan panduan teks dan formulir setelah kunjungan awal di HTTPS atau localhost jika peramban mengizinkan service worker. Video web dimuat saat diputar. Untuk menyimpan versi hemat data di peramban yang mendukung Cache Storage, pilih **Simpan video untuk luring** sebelum memutus jaringan. Gunakan berkas HTML mandiri untuk menonton tanpa internet.

Pilihan ukuran huruf, draf formulir, nomor pengajuan, kalkulator, riwayat latihan, dan catatan pengurus disimpan di penyimpanan lokal peramban bila tersedia. Penyimpanan untuk berkas lokal bergantung pada peramban dan lokasi berkas. Rekaman pilihan pengguna, takarir, dan transkrip tambahan hanya berlaku sampai halaman dimuat ulang. Membuka berkas HTML dan membuka alamat web menghasilkan dua ruang latihan terpisah.

## Demo singkat versi 3

Gunakan **Coba simulasi** di beranda atau tambahkan `#simulasi` pada alamat web. **Ganti peran** menampilkan tujuh pintu masuk. Latihan memakai satu koperasi rekaan, Desa Makmur, KDMP-01. Panduan umum dapat diakses tanpa masuk.

| Tujuan | Cara mencoba | Hasil yang bisa dilihat |
| --- | --- | --- |
| Daftar sampai diterima | Pilih **Daftar anggota**, isi data contoh, beri persetujuan, periksa luas, lalu pilih izin buram dan kirim. | Nomor, waktu, dan pemeriksa. Jika jaringan putus, nomor tetap sama saat koneksi kembali. |
| Perbaiki bukti | Pilih **Petugas lapangan**, **Periksa bukti**, lalu **Minta perbaikan**. Kembali sebagai pekebun dan gunakan contoh jelas. Kirim versi 2 dan periksa lagi sebagai petugas. | Riwayat dua versi. A02 milik Budi juga tersedia sebagai contoh perpanjangan izin terpisah. |
| Coba rotasi | Mulai dari pemeriksaan di ruang pengurus. Buka **Kalender**, pilih petak, nyatakan minat dan coba kedua keputusan. | Kuota berubah saat kedua pihak sepakat. A04 dan A05 tertunda. B01 untuk Juni tidak masuk kuota Januari. |
| Negosiasi | Buka contoh 5 ha di ruang pengurus, lalu **Bursa jagung**. Kirim permintaan, tawarkan, setujui sebagai pembeli dan ajukan perubahan harga. | Dua versi berdampingan. Persetujuan harus diulang. Kuota penawaran bursa ditahan 30 menit waktu latihan. |
| Uji saldo | Di bursa, buka **Ubah asumsi**. Pertahankan 20.000 kg pada Rp5.000/kg dengan biaya Rp70 juta dan panen 18.000 kg. | Impas Rp3.500/kg. Pembelian tambahan Rp12 juta menyisakan Rp18 juta sebelum pembagian. |
| Pantau pasokan | Lanjutkan ke pembayaran dan panen di ruang pengurus. Setelah 18.000 kg lolos uji, buka **Risiko**. | Satu kasus pasokan kurang 2.000 kg. Periksa pengganti, kemudian catat pembelian sesuai bukti. |
| Pantau kegiatan | Dari ruang pekebun, catat kerusakan dan buka kotak masuk. Jadwalkan kunjungan dan tulis hasilnya. | Nomor kasus dan jejak tindak lanjut petugas. Laporan pekebun belum mengubah stok terverifikasi. |
| Evaluasi | Buka **Pendapatan** di ruang pekebun. Coba kebutuhan Rp3 juta dan kenaikan penghasilan dari Rp1 juta menjadi Rp2 juta. | Defisit turun 50%. Jika defisit awal nol, aplikasi menampilkan perubahan dalam rupiah. Cetak ringkasan atau simpan lewat pilihan PDF peramban. |
| Rekap | Masuk sebagai bendahara atau buka **Buku kas** melalui pengurus. | CSV per kategori masuk dan keluar, tanpa nama anggota. |

### Batas simulasi

- Bila belum ada latihan pengurus, kalender membuka contoh awal tanpa kecocokan dan bursa menyediakan contoh 5 ha siap ditawar. Keputusan yang dicatat memakai keadaan latihan yang sama. **Mulai ulang** di pengurus mengganti catatan musim SAL-01. Pengajuan, kegiatan, dan penghitungan keluarga disimpan terpisah.
- Petak pada panduan umum merupakan contoh tetap. Formulir pendaftaran mencatat pengajuan dan versi bukti untuk pemeriksaan. Pengajuan baru tidak otomatis menjadi salah satu dari lima petak latihan. Survei dan kewenangan petugas yang sebenarnya masih perlu dibangun pada tahap B.
- Pilihan berkas bukti hanya untuk pratinjau lokal. Aplikasi menyimpan cara pemeriksaan dan status, tanpa menyalin berkas pribadi. Gunakan opsi contoh untuk mendemonstrasikan kondisi buram atau jelas. Kode sekali pakai ditampilkan di layar sebagai latihan. Tidak ada SMS. Status diterima hanya meniru perpindahan status saat peramban kembali daring.
- Bila memakai perangkat bersama, gunakan data rekaan dan bersihkan penyimpanan situs sesudah latihan. Langkah ini juga menghapus latihan, draf, dan video yang tersimpan untuk luring.

## Mencoba sebagai pekebun

1. Pilih **Perbesar teks**. Gunakan **Teks biasa** untuk mengembalikan ukuran.
2. Buka **Cari lahan**, pilih **A01**, lalu **Hitung untuk 1 ha**. Perkiraan panen 5 ton dan batas usulan 4 ton.
3. Periksa A04 dan A05. A04 hanya punya waktu dua bulan. A05 masih menunggu izin. Pilih **Minta bantuan** untuk menyiapkan pertanyaan atau mencetak formulir.
4. Buka **Video** untuk menonton panduan 90 detik. Pilih **Baca panduan lengkap** untuk membaca lima langkah.

## Mencoba sebagai pengurus

Pilih **Simulasi pengurus** di bagian bawah layar. Alamat langsung memakai akhiran `#pengurus`. Perubahan dalam latihan pengurus tidak mengubah petak tetap pada panduan publik.

### Latihan izin dan kuota

- **Mulai dari pemeriksaan** membuka petak tanpa persetujuan. Pilih petak, periksa izin dan batasnya, lalu catat keputusan pemilik dan penggarap secara terpisah. Jika ditolak, coba calon lain.
- **Buka contoh 5 ha** memuat contoh tiga petak dengan bukti dan persetujuan terdahulu. A01, A02, dan A03 menghasilkan perkiraan 25 ton dan batas 20 ton.
- Buka A02, pilih **Batalkan akses A02**, lalu konfirmasi alasan. Tersisa 3,5 ha dan batas 14 ton. Untuk mencoba sisa kuota 6 ton, catat pesanan lain sebesar 8000 kg. Perubahan sebelum akad memerlukan persetujuan ulang. Sesudah akad, perubahan petak memunculkan peringatan dan angka akad dikunci.

### Latihan SAL-01 sampai selesai

1. Mulai ulang dengan contoh 5 ha. Pada **Akad**, tinjau draf 20000 kg dengan harga Rp5.000 per kg. Catat persetujuan pengurus dan pembeli.
2. Pada bagian bendahara, coba bukti Rp80 juta. Saldo tetap nol. Untuk melanjutkan, masukkan bukti baru sebesar Rp100 juta dan catat hasil pemeriksaan. Jalankan pemeriksaan kedua.
3. Pada **Panen**, terima 18000 kg yang lolos uji. Catat pembelian 2000 kg senilai Rp12 juta. Kirim 20000 kg. Masukkan 19500 kg yang diterima dan tulis alasan retur 500 kg.
4. Beli lagi 500 kg senilai Rp3 juta. Kirim dan konfirmasikan 500 kg. Catat penanganan retur. Barang dalam perjalanan belum mengurangi kewajiban.
5. Pada **Hak anggota**, catat upah contoh empat hari senilai Rp480.000. Konfirmasikan jumlah dan biaya pribadi. Pilihan **Jumlah berbeda** menahan penutupan hingga pemeriksa kedua mencatat penyelesaian dan penggarap mengonfirmasi ulang.
6. Pada **Laporan**, cocokkan biaya lain Rp69.520.000. Total biaya operasi termasuk upah Rp70 juta. Pembelian pengganti Rp15 juta menyisakan Rp15 juta sebelum pembagian. Tutup simulasi setelah pemeriksaan. Cetak ringkasan dan riwayat.

## Menjalankan dari kode

Gunakan Node.js 24 dan npm. Perintah berikut dijalankan dari direktori yang berisi package.json.

```sh
npm ci
npm run dev
```

Untuk membuat folder web dist dan HTML mandiri, jalankan langkah berikut.

```sh
npm run build
npm test
npm run preview -- --port 3000 --strictPort
```

Di terminal kedua, jalankan uji browser pada versi yang sudah dibuat. Sesuaikan CHROME_PATH dengan lokasi Chromium. Gunakan browser yang mendukung H.264 dan AAC.

```sh
BASE_URL=http://localhost:3000/ CHROME_PATH=/usr/bin/chromium npm run test:browser
```

Logika kuota dan transaksi ada di src/data.ts dan src/cooperative.ts. Komponen simulasi ada di src/Staff.tsx. Direktori public memuat video, takarir, ikon, serta ilustrasi. Teks narasi ada di src/naskah.json.

## Perangkat desain dan animasi

Panduan proyek tersedia di `.agents/skills`. UI/UX Pro Max dipakai untuk alur, ukuran sasaran sentuh dan aksesibilitas. Komponen shadcn/ui meliputi tombol, penanda status, pesan, dan indikator langkah. Motion menangani interaksi kartu dan perpindahan langkah. Anime.js menggerakkan garis ilustrasi dan grafik. Keduanya mengikuti preferensi pengurangan gerak sistem. Petunjuk Anime.js disusun secara lokal dari dokumentasi pustaka. Aplikasi tidak memerlukan layanan MCP Motion saat dijalankan.

Kode alur versi 3 terdapat di `src/Village.tsx`, `src/Enrollment.tsx`, `src/Market.tsx` dan `src/Farm.tsx`. Rumus dan perubahan status dapat diperiksa terpisah di `src/economics.ts`, `src/cases.ts` dan `src/cooperative.ts`. Pembuatan paket menyatukan JavaScript agar HTML mandiri dapat dibuka tanpa mengunduh berkas tambahan.

## Batas penggunaan

- Latihan memakai satu musim, satu pesanan, satu contoh upah keluarga, dan kode bukti rekaan. Nilai mutu, tanggal, kode, dan risiko adalah contoh. Tidak ada verifikasi bank, dokumen, identitas, atau keputusan hukum dan syariah.
- Tombol peran hanya menyimulasikan keputusan. Penyimpanan lokal tidak menyediakan kontrol akses server, sinkronisasi antarperangkat, pemeriksa independen, arsip yang kebal perubahan, atau pencadangan. Jangan masukkan data pribadi atau transaksi nyata.
- Uji otomatis tidak menggantikan uji bersama pekebun, pemeriksaan pembaca layar, validasi koperasi, atau penilaian dampak satu musim.
- Video latihan memakai suara sintetis Piper [id_ID news_tts medium](https://huggingface.co/rhasspy/piper-voices/tree/main/id/id_ID/news_tts/medium) dengan data [Indonesian Speech News TTS](https://github.com/s-sakti/data_indsp_news_tts), [CC BY-NC-SA 4.0](https://creativecommons.org/licenses/by-nc-sa/4.0/). Narasi dibuat untuk demonstrasi nonkomersial. Untuk pemakaian komersial, ganti suara atau pastikan hak pakainya. Naskah dan takarir disertakan.
- Ilustrasi kebun dan kegiatan dibuat untuk prototipe ini. Lisensi pustaka, ikon Lucide, dan jenis huruf disertakan di direktori licenses.
