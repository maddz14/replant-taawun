# Pengujian REPLANT-TA’AWUN v3

Yang diuji adalah demonstrasi tahap A dengan data rekaan di Chromium 156 pada Linux. Uji antarmuka menggunakan Playwright. Uji rumus dan perubahan status menggunakan Node.js 24. Perintah untuk mengulanginya ada di README.md.

## Hasil menurut skenario PRD

| ID | Hasil yang diperiksa | Cakupan |
| --- | --- | --- |
| U01 | Hanya A01–A03 lolos, seluas 5 ha. A04 terlalu singkat. A05 menunggu izin. | Rumus dan antarmuka |
| U02 | Setelah A02 batal, batas 14 ton dikurangi pesanan 8 ton menyisakan 6 ton. | Rumus dan antarmuka |
| U03 | Dua tab satu peramban meminta 4 ton. Satu berhasil, tab lain harus meninjau ulang dan sisa kuota 2 ton. | Lokal dengan Web Locks. Belum lintas perangkat |
| U04 | Bukti Rp80 juta untuk akad Rp100 juta tidak menambah kas. Referensi yang sama ditolak. | Simulasi |
| U05 | Penerimaan 19.500 dari 20.000 kg masih menyisakan kewajiban 500 kg. | Simulasi |
| U06 | Isolasi akun pembeli dan data keluarga memerlukan server dengan autentikasi. | Belum tersedia |
| U07 | Rekaman rusak menampilkan bantuan dan jalur kembali. Takarir serta video bawaan dapat diputar. | Penggantian lokal. Belum ada penerbitan permanen |
| U08 | Keberatan upah menahan penutupan. Setelah penyelesaian, anggota perlu mengonfirmasi kembali. | Identitas pemeriksa diperankan |
| U09 | Izin buram mendapatkan alasan perbaikan. Versi 2 diverifikasi pada pengajuan yang sama. Berkas dengan isi tidak cocok ditolak. | Simulasi dan pemeriksaan format di peramban |
| U10 | Menolak A01 tidak mengikat penggarap. B01 baru tersedia untuk rotasi Juni. Petak terpilih masuk kuota setelah kedua persetujuan. | Simulasi |
| U11 | Harga Rp5.000 berubah menjadi Rp5.200. Versi lama terlihat, persetujuan harus diulang, dan akad aktif terkunci. | Simulasi |
| U12 | Panen 18.000 kg untuk janji 20.000 kg menghasilkan satu kasus kekurangan 2.000 kg. Biaya contoh Rp12 juta sebelum angkut. | Simulasi |
| U13 | Nomor lokal tetap sama saat kembali daring. Pengulangan pemrosesan tidak mengganti waktu penerimaan pertama. | Simulasi jaringan tanpa server |
| U14 | Penolakan akses admin konten ke rekening dan pencatatan permintaan langsung perlu diuji di server. | Belum tersedia |
| U15 | Kebutuhan Rp3 juta dan perubahan penghasilan dari Rp1 juta ke Rp2 juta menghasilkan penurunan defisit 50%. Defisit awal nol tidak menampilkan persentase. | Rumus dan antarmuka |
| U16 | Draf bertahan saat pindah halaman. Teks besar tetap aktif. Panduan dan video hemat data yang telah disimpan bisa dibuka setelah jaringan dimatikan. | Peramban dengan penyimpanan lokal |

## Batas pengujian

Pemeriksaan otomatis mencakup lebar 320 dan 360 piksel, tablet, desktop, dua ukuran huruf, navigasi papan ketik, tampilan cetak, pemutaran video dan pemeriksaan aksesibilitas dengan axe. Berkas HTML mandiri diuji dengan memasok hanya isi HTML dan menonaktifkan jaringan untuk permintaan lain.

Belum ada uji langsung bersama pekebun, penilaian pembaca layar oleh pengguna, pengujian perangkat fisik, rekonsiliasi bank, validasi syariah, atau pengukuran dampak satu musim. Seluruh angka ekonomi merupakan skenario perhitungan. Hasil ini belum cukup untuk menggunakan data pribadi atau membuka transaksi nyata.
