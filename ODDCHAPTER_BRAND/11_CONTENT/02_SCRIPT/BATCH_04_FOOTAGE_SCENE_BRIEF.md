# Batch 04 — brief visual foto/footage per scene

**Status:** `DIHENTIKAN SEBAGAI ARAH KREATIF · DIGANTIKAN SCENE-SPECIFIC ILLUSTRATIVE STANDARD`
**Episode:** B04-S02, B04-S06, B04-S07, B04-S15, B04-S16

> **Disupersede pada 30 November 2026.** Pemilik menolak b-roll stok bertema
> karena tidak terhubung tepat dengan kalimat narasi. Tidak ada master baru yang
> boleh memakai brief ini sebagai arah kreatif. Rujukan berlaku adalah standar
> scene-specific di `BATCH_04_OWNER_PRODUCTION_EXCEPTION.md` dan proof
> `B04-S02-SCENE-SPECIFIC-PROOF`.

Dokumen ini mempertahankan jejak discovery footage yang sudah dilakukan; ia bukan
lagi instruksi untuk render final. Tidak ada aset dari episode/Drive terdahulu
boleh dipakai ulang.

## Kontrak Remotion

- Visual utama: `OffthreadVideo` untuk clip footage dan `Img` untuk still/foto.
- Ritme: cut 3–5 detik, minimal 12 visual cut unik per Short; dua cut boleh
  menjelaskan satu beat bila narasi membutuhkannya.
- Foto memakai gerak kamera deterministik seperti `scenes/PhotoScene.tsx`:
  push-in, pull-out, pan kiri/kanan, micro-shake, exposure flicker, scrim untuk
  area teks, dan hard-cut flash.
- Footage memakai trim/offset aman, motion crop, grade, cut flash, serta zoom/pan
  yang tidak merusak subjek.
- Teks: point text pendek mengikuti beat narasi; caption final tampil per kata
  dan tidak boleh menutup seluruh visual. Diagram hanya overlay singkat ketika
  menerangkan mekanisme/metode.
- Footage stok ditandai `ILUSTRASI · FOOTAGE STOK` pada kemunculan pertama tiap
  clip; foto/arsip menampilkan credit ringkas dan sumber lengkap di outro.
- Tidak ada musik atau SFX baru sebelum gerbang hak audio tersendiri lolos.

## Rencana per video

| Slot | Beat visual utama | Foto/footage yang dicari | Point text / overlay | Batas keras |
|---|---|---|---|---|
| B04-S02 Cottingley | 5 foto → desa/stream → kamera/pelat → surat/pengakuan → foto kelima | Footage baru: aliran sungai/semak Yorkshire-evocative, kamera vintage generik, tangan membuat paper cutout, menulis surat, meja bukti. Foto arsip hanya jika per-file cleared. | `5 FOTO`, `1917`, `KAMERA + PELAT`, `1983`, `FOTO KELIMA?` | Tidak ada foto peri/anak/surat asli tanpa izin; tak ada foto AI yang tampil sebagai arsip. |
| B04-S06 Clever Hans | kuda tenang → komisi → penanya tahu/tidak tahu → mikro-isyarat → pelajaran metode | Footage baru: kuda santai di lapangan/stable yang aman, pengamat dari belakang, tangan memberi isyarat netral, buku/ruang uji. Foto Hans hanya dengan PD/license yang terverifikasi. | `1904`, `TIDAK ADA TRIK SENGAJA`, `PENANYA TAHU?`, `ISYARAT TAK SADAR` | Tidak ada hewan stres, dikekang, dipacu, atau diperlakukan sebagai bukti telepati. |
| B04-S07 Piltdown | lokasi/batuan → fragmen generik → uji bahan → bandingkan → kesimpulan | Footage baru: batu/geologi, meja lab netral, mikroskop, sarung tangan menangani batu generik, rak koleksi. Foto objek Piltdown hanya bila object-level clearance ada. | `1912`, `TERLALU COCOK`, `UJI FLUOR`, `2 SPESIES`, `BAHAN MEMBANTAH CERITA` | Tidak ada rekonstruksi hominin sebagai fakta, gore, atau klaim pelaku tunggal. |
| B04-S15 Hitler Diaries | berita sensasi → meja pemeriksaan → kertas/benang/tinta generik → cross-check → tiga gerbang | Footage baru: mesin cetak/netral, meja lab dokumen generik, serat kertas, benang/buku tanpa simbol, ruang arsip generik. | `1983`, `3 JALUR`, `BAHAN`, `FORENSIK`, `ARSIP`, `TIDAK AUTENTIK` | Tidak ada ikonografi, simbol, potret, kutipan, lagu, atau footage Nazi; tidak ada scan diary/arsip Bundesarchiv tanpa izin. |
| B04-S16 Sokal Affair | fisikawan/penulis generik → manuscript → terbit → diskusi → cek argumen | Footage baru: perpustakaan, menulis/ngetik, stack jurnal generik tanpa cover terbaca, diskusi akademik netral, papan/rumus abstrak. | `1996`, `TERBIT`, `PARODI`, `JARGON`, `SIAPA MEMERIKSA?` | Tidak ada screenshot situs NYU, scan artikel, cover Social Text, atau framing yang merendahkan bidang ilmu. |

## Proses aset

1. Discover kandidat clip baru melalui katalog stock yang lisensinya dapat
dicatat; hasil discover belum boleh di-render.
2. Pilih kandidat secara manual berdasarkan judul/preview dan audit seluruh
asset ODDCHAPTER agar tidak reuse.
3. Lengkapi manifest per-file: beat, asset ID, URL, license, credit, label,
status hak, dan reviewer. Foto/arsip memerlukan bukti lebih ketat daripada
footage ilustratif.
4. Baru unduh file pilihan, salin ke runtime public, integrasikan dengan
Remotion, render master baru, QC, dan review Drive.

Tidak ada langkah dalam brief ini yang mengizinkan upload atau mengubah
`DO_NOT_QUEUE`.
