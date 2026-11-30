# Batch 04 — QC visualisasi v2 (artefak internal, disupersede)

**Tanggal render/QC:** 6 November 2026
**Klasifikasi:** `INTERNAL_QC_ARTIFACT · VISUALISASI V2 · DRIVE-VERIFIED · BUKAN MASTER PUBLIK`
**Kebijakan visual:** diagram dan tipografi orisinal saja, berdasarkan
`02_SCRIPT/BATCH_04_OWNER_PRODUCTION_EXCEPTION.md`.

> **Status terkini:** pemilik menolak pass ini sebagai bentuk visual rilis karena
> ia tidak menyajikan footage/foto per scene. Dokumen ini mempertahankan bukti
> render dan QC saja; pass v2 tidak boleh dipakai untuk upload atau penjadwalan.
> Master berikutnya wajib memakai asset manifest foto/footage yang telah cleared.

Lima master berikut dirender dengan `@remotion/renderer` memakai Chromium
`@sparticuz/chromium` 153.0.8010.0. Tidak ada foto, scan, arsip, footage stok,
visual AI, atau aset Drive di dalam render. FFmpeg hanya menormalisasi audio,
mengenkode AAC, dan membuat MP4 faststart setelah video Remotion dirender.

Pass visualisasi v2 menambahkan *motion evidence trace* pada tiap scene:
node, jalur pemeriksaan, sweep, dan label proses yang bergerak. Diagram ini
sepenuhnya digambar kode; ia tidak meniru foto, arsip, surat, jurnal, fosil,
hewan, atau artefak. Motif pemeriksaan dokumen juga diganti dari bentuk lembar
ke triangulasi verifikasi abstrak supaya tidak dapat terbaca sebagai reproduksi
dokumen sejarah.

## Hasil QC teknis

| Slot | Master internal | Durasi | Ukuran | SHA-256 | Loudness | True peak |
|---|---|---:|---:|---|---:|---:|
| B04-S02 | `B04-S02_cottingley-fairies_original-only_visualisation-v2_internal-master.mp4` | 56,500 dtk | 51.745.992 byte | `0acbedf40c3c1a51e5aede7b39d70f430240e06aef01a37acc110d9e953bfc83` | −14,23 LUFS | −1,50 dBTP |
| B04-S06 | `B04-S06_clever-hans_original-only_visualisation-v2_internal-master.mp4` | 50,900 dtk | 43.865.903 byte | `bc814bddae694ad2662530c21ac36c03626b38a705b39d97b7aafaae19053299` | −14,11 LUFS | −1,49 dBTP |
| B04-S07 | `B04-S07_piltdown-man_original-only_visualisation-v2_internal-master.mp4` | 49,033 dtk | 46.243.643 byte | `a4c4cfe2be8824013100e0911654d7a1d78dab647f6d8c783922c4ec1e3a29a7` | −14,14 LUFS | −1,48 dBTP |
| B04-S15 | `B04-S15_hitler-diaries_original-only_visualisation-v2_internal-master.mp4` | 56,900 dtk | 50.584.352 byte | `4a4edc9dc221ca191e27797193d270d66820f53ee262eb3c966d6f09d448143f` | −14,11 LUFS | −1,49 dBTP |
| B04-S16 | `B04-S16_sokal-affair_original-only_visualisation-v2_internal-master.mp4` | 44,467 dtk | 42.772.015 byte | `48c3e52948eb70031353b483da9f2894420e4a86d17879646941851ccb177dfb` | −14,20 LUFS | −1,49 dBTP |

Lokasi master dan laporan mesin yang tidak di-commit:

```text
ODDCHAPTER_BRAND/10_FILM/remotion/output/batch04/masters/
ODDCHAPTER_BRAND/10_FILM/remotion/output/batch04/reports/
ODDCHAPTER_BRAND/10_FILM/remotion/output/batch04/qc/
```

Pemeriksaan otomatis `node scripts/qc-batch04-original-only.mjs` lulus **80/80**:

- MP4/H.264, 1080×1920, 30 fps, `yuv420p`;
- AAC, 48 kHz, stereo;
- durasi cocok dengan manifest render;
- SHA-256 master cocok dengan report render;
- loudness −14 ±0,5 LUFS dan true peak ≤ −1 dBTP;
- still QC opening/middle/outro tersedia untuk semua master.

## Review visual manual

Sampel opening, middle, dan outro tiap cut diperiksa. Semua memakai diagram
abstrak orisinal, header progres, label `DIAGRAM ORISINAL · SUMBER DI DESKRIPSI`,
dan outro sumber. Tidak ada visual yang menyerupai foto/arsip.

- B04-S15 secara khusus tidak menampilkan simbol, propaganda, potret, atau
  footage Nazi; visualnya terbatas pada diagram pemeriksaan dokumen generik.
- B04-S02 tidak menampilkan foto Cottingley, surat Elsie, atau wajah anak.
- B04-S06 tidak menampilkan hewan yang dipaksa maupun klaim telepati.
- B04-S07 tidak menampilkan rekonstruksi manusia purba sebagai bukti.
- B04-S16 tidak menampilkan scan artikel atau cover jurnal.

## Verifikasi Drive

Kelima master visualisasi v2 diunggah sebagai kandidat review ke subfolder
[`VISUALISASI V2 — INTERNAL MASTER CANDIDATES — DO NOT UPLOAD`](https://drive.google.com/drive/folders/1yV-4xCb0NYlkwsofqPCD8ZelQA0qMYfM).
Ukuran remote dan MD5 Drive cocok dengan berkas lokal sebelum/ sesudah upload.
Folder induk tetap menyimpan pass v1 sebagai riwayat review. Kedua pass tidak
lagi menjadi kandidat rilis setelah arahan pemilik meminta footage/foto per scene.

| Slot | Drive file ID | Ukuran Drive | MD5 lokal = Drive |
|---|---|---:|---|
| B04-S02 | `1hQktwe2lFjdtoJupaNicnnm39NlsEXuC` | 51.745.992 byte | `cd57001885e266fe99ad64bf00769e84` |
| B04-S06 | `1M233K217wl4Pt7AMMyskcZMUuAIgCg-3` | 43.865.903 byte | `37826f0c34f6347356d2a006a8b61533` |
| B04-S07 | `16NDFZq__VG6GpBw0Ib1R2s4KEalLr8B1` | 46.243.643 byte | `57aced0f4652928b513d0ebedccefb79` |
| B04-S15 | `1VaFLW7juH9Taosv8py5Q_IW3SRT33a0n` | 50.584.352 byte | `087b5ba07d42bb3c69a41f718334f1ea` |
| B04-S16 | `1OamyoXxpyYjCJ27sshnnS0nS7CVg2wBD` | 42.772.015 byte | `906db1f0ed64ea0631228431af9f25a5` |

## Yang belum lulus / tidak dilakukan

QC dan verifikasi Drive ini **tidak** mengesahkan publikasi. Lima master belum
memiliki caption final tersinkron per kata, belum menerima review pemilik atas
cut final, dan belum memiliki izin upload eksplisit. Tidak ada konektor YouTube
langsung di Arena, tetapi jalur GitHub Actions → Zernio → YouTube yang sudah ada
dapat dipakai setelah persetujuan final; detail pemeriksaannya ada di
`02_SCRIPT/BATCH_04_ZERNIO_ROUTE_AUDIT.md`. Tidak ada jadwal publik/queue yang
dibuat oleh pass ini.

Sebelas slot lain (`B04-S01`, `S03`, `S04`, `S05`, `S08`–`S14`) belum punya skrip
sumber-lolos; tidak dirender dan tetap `DO_NOT_QUEUE`.
