# Batch 04 — QC internal master candidate

**Tanggal render/QC:** 6 November 2026
**Klasifikasi:** `INTERNAL_MASTER_CANDIDATE · DRIVE-VERIFIED · BUKAN MASTER PUBLIK`
**Kebijakan visual:** diagram dan tipografi orisinal saja, berdasarkan
`02_SCRIPT/BATCH_04_OWNER_PRODUCTION_EXCEPTION.md`.

Lima master berikut dirender dengan `@remotion/renderer` memakai Chromium
`@sparticuz/chromium` 153.0.8010.0. Tidak ada foto, scan, arsip, footage stok,
visual AI, atau aset Drive di dalam render. FFmpeg hanya menormalisasi audio,
mengenkode AAC, dan membuat MP4 faststart setelah video Remotion dirender.

## Hasil QC teknis

| Slot | Master internal | Durasi | Ukuran | SHA-256 | Loudness | True peak |
|---|---|---:|---:|---|---:|---:|
| B04-S02 | `B04-S02_cottingley-fairies_original-only_internal-master.mp4` | 56,500 dtk | 38.868.177 byte | `dae90e582864827d1be0fe6460674db09aad2e1f87d530578e5eb57dc32368aa` | −14,23 LUFS | −1,50 dBTP |
| B04-S06 | `B04-S06_clever-hans_original-only_internal-master.mp4` | 50,900 dtk | 34.104.258 byte | `d72bf5a7b300b44717c894fb616a9eb20e6927914b2996e6bccfedc994b550f6` | −14,11 LUFS | −1,49 dBTP |
| B04-S07 | `B04-S07_piltdown-man_original-only_internal-master.mp4` | 49,033 dtk | 37.315.225 byte | `7ed928b8d4700060d0e6851186ac3d3c84f5d22bbee009a50cf51d93d47d4271` | −14,14 LUFS | −1,48 dBTP |
| B04-S15 | `B04-S15_hitler-diaries_original-only_internal-master.mp4` | 56,900 dtk | 39.711.846 byte | `4bcc09c8b255fa41cce15ee8ae78ee9ac8427cce9a859aa2288114748134e7bf` | −14,11 LUFS | −1,49 dBTP |
| B04-S16 | `B04-S16_sokal-affair_original-only_internal-master.mp4` | 44,467 dtk | 35.522.475 byte | `8f6bb976676456d1c459039ab0d2239c7296a07e00c7df5d414bee7f8f6ac87a` | −14,20 LUFS | −1,49 dBTP |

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

Kelima master diunggah sebagai kandidat review ke folder
[`BATCH 04 — INTERNAL MASTER CANDIDATES — DO NOT UPLOAD`](https://drive.google.com/drive/folders/1YaAp4z8jddiMl8n5cqsiuO9HJvpZCFQs).
Ukuran remote dan MD5 Drive cocok dengan berkas lokal sebelum/ sesudah upload.

| Slot | Drive file ID | Ukuran Drive | MD5 lokal = Drive |
|---|---|---:|---|
| B04-S02 | `1BPhUpb4fw0kL19CguovrMvfNLX4XZdQJ` | 38.868.177 byte | `9cecd0187af6e240c6a94c0256ecc759` |
| B04-S06 | `1Km0uxwb4rUElD-AkxXHrTn3oONApL6qq` | 34.104.258 byte | `c0d2dc3331f158ca3bc27b2d06f61613` |
| B04-S07 | `13uZxM1ZSHig1OfP-t3C7UDHWBX6TG3h0` | 37.315.225 byte | `c654ba10c9f36f2b14f91b7cf0a497d0` |
| B04-S15 | `12qV5rBTWg9x3J2RfgWY-cL4rP1Y1nT6h` | 39.711.846 byte | `fbbb6544dc9ca0ee5441f2169d1e4878` |
| B04-S16 | `1qq2orVGoIVIpQNoWJS8a2YlCzB-ljASF` | 35.522.475 byte | `e35ef84f76adce74da327e9378059eab` |

## Yang belum lulus / tidak dilakukan

QC dan verifikasi Drive ini **tidak** mengesahkan publikasi. Lima master belum
memiliki caption final tersinkron per kata, belum menerima review pemilik atas
cut final, dan belum memiliki izin upload eksplisit. Konektor YouTube juga tidak
tersedia untuk sesi ini, sehingga tidak ada jadwal publik/queue yang dapat dibuat.

Sebelas slot lain (`B04-S01`, `S03`, `S04`, `S05`, `S08`–`S14`) belum punya skrip
sumber-lolos; tidak dirender dan tetap `DO_NOT_QUEUE`.
