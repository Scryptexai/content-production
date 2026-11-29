# Batch 04 — audit jalur Zernio → YouTube

**Audit dicatat:** 6 November 2026
**Status:** `ROUTE TERSEDIA · TIDAK ADA ANTREAN BATCH 04 DIBUAT`

## Jawaban ringkas

Jalur unggah yang dipakai kanal sebelumnya **bukan** konektor YouTube langsung
di Arena. Jalurnya adalah GitHub Actions:

```text
satu JSON antrean yang disetujui → GitHub Actions → cek kredensial Zernio
→ unduh master dari Drive + cek hash → Zernio → YouTube
```

Workflow aktifnya adalah `.github/workflows/youtube-upload.yml`. Ia dipicu oleh
push yang mengubah tepat satu berkas `11_CONTENT/06_UPLOAD/queue/*.json` dengan
`status: "requested"` dan `approved: true`; ia tidak membutuhkan klik manual.
Setiap job lalu menjalankan pemeriksaan akun Zernio terlebih dahulu sebelum
mengunduh atau mengirim MP4.

## Bukti yang tersedia di repository/GitHub

- Rekam GitHub Actions `45805232384`, bernama **Upload episode to YouTube
  (Zernio)**, berstatus `success`. Semua step inti sukses: `Cek kredensial
  Zernio`, `Unduh master dari Drive + siapkan thumbnail`, dan `Unggah ke
  YouTube lewat Zernio`.
- Rekam sebelumnya `45805058138` gagal pada unduhan master Drive untuk LF04,
  **setelah** step `Cek kredensial Zernio` sukses; step unggah tidak dijalankan.
  Itu bukan indikasi OAuth/API key YouTube terputus.
- Snapshot `06_UPLOAD/zernio-accounts.json` mencatat akun YouTube ODDCHAPTER
  aktif, enabled, tidak meminta reconnect, dan memiliki scope upload. Snapshot
  tersebut juga mencatat 29 video ketika data itu diambil; angka ini wajar lebih
  rendah daripada hitungan pemilik saat ini bila ada unggahan sesudah snapshot.
- `06_UPLOAD/published.json` menyimpan URL YouTube dan post ID dari unggahan
  terdahulu sebagai ledger anti-duplikasi.

> **Catatan tanggal:** beberapa timestamp GitHub/berkas yang sudah tersimpan
> berada pada 22–26 November 2026, sedangkan tanggal sesi Arena adalah 6
> November 2026. Timestamp tersebut diperlakukan sebagai bukti historis di
> repository, bukan sebagai pemeriksaan langsung “hari ini”. Tidak ada nilai
> secret, API key, token, atau ID kredensial yang dicatat dalam dokumen ini.

## Batas akses agen

- Konektor YouTube langsung tidak tersedia di Arena; ini tidak menonaktifkan
  jalur Zernio berbasis GitHub Actions.
- Pengujian `workflow_dispatch` manual dari sesi ini ditolak GitHub dengan
  `403 Resource not accessible by integration`. Itu adalah batas izin token
  agen (`actions:write`), **bukan** kegagalan autentikasi Zernio/YouTube.
- Jalur normal tetap push-triggered. Maka, setelah semua gerbang rilis terpenuhi,
  satu commit antrean yang eksplisit dan disetujui akan menjalankan workflow
  seperti mekanisme unggahan sebelumnya.

## Gerbang sebelum Batch 04 boleh memakai jalur ini

Kelima kandidat visualisasi v2 masih **internal only**. Sebelum membuat satu
berkas antrean pun, perlu ada:

1. review pemilik terhadap master v2 di Drive;
2. caption final tersinkron yang disetujui;
3. metadata upload per video, termasuk sumber, disclosure visual original-only,
   judul/deskripsi, dan hash master v2;
4. otorisasi upload eksplisit dari pemilik, dengan satu slot/tanggal per push;
5. preflight Zernio oleh workflow saat antrean tersebut diproses.

Dokumen ini tidak memberikan otorisasi unggah, tidak membuat jadwal publik, dan
tidak mengubah 11 slot Batch 04 yang tetap `DO_NOT_QUEUE`.
