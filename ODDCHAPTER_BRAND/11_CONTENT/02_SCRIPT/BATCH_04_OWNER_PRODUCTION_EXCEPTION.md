# Batch 04 — keputusan produksi pemilik dan pengecualian visual

**Dicatat:** 6 November 2026
**Dasar keputusan pemilik:** pilihan eksplisit pada sesi ini untuk memproses
seluruh rencana 16 Shorts, memakai pengecualian visual original-only, dan
menghubungkan YouTube sebelum penjadwalan publik.

## Keputusan yang berlaku

1. **Lingkup rencana tetap 16 Shorts**, tetapi hanya lima slot yang memiliki
   draf skrip dan review klaim saat ini yang dapat masuk pekerjaan teknis:
   `B04-S02`, `B04-S06`, `B04-S07`, `B04-S15`, dan `B04-S16`.
   Sebelas slot lain tidak memiliki skrip yang memenuhi gerbang sumber; mereka
   tetap `DO_NOT_QUEUE` dan tidak boleh dirender.
2. Untuk lima slot di atas, pemilik mengizinkan **pengecualian terikat** dari
   syarat source-document visual: render internal boleh memakai hanya diagram,
   bentuk, peta konseptual non-geografis, dan tipografi **orisinal buatan kode**.
   Tidak ada arsip, scan, foto koleksi, footage stok, musik pihak ketiga, visual
   AI, atau aset dari Drive yang boleh dipakai dalam pengecualian ini.
3. Pengecualian ini meng-clear **kelas aset original-only** untuk lima render
   internal. Ia tidak meng-clear materi pihak ketiga apa pun dan tidak mengubah
   status `PENDING`/`REJECTED` pada `BATCH_04_ASSET_RIGHTS_GATE.md`.
4. Semua visual harus menyatakan `DIAGRAM ORISINAL · SUMBER DI DESKRIPSI` pada
   kartu/kredit akhir, serta tidak boleh menyerupai foto, dokumen, surat, jurnal,
   atau artefak asli.
5. Finalisasi publik tetap memerlukan: script/VO yang terkunci, render master,
   QC lulus, verifikasi master di Drive, YouTube yang terhubung, dan persetujuan
   upload eksplisit setelah hasil QC tersedia. Keputusan ini bukan upload publik
   otomatis.

## Konsekuensi produksi

- Lima video yang memenuhi butir di atas dapat dibuat sebagai
  `INTERNAL_MASTER_CANDIDATE` dan melewati QC teknis.
- Label/kredit sumber adalah atribusi fakta, bukan klaim bahwa visual adalah
  dokumen sumber atau arsip berlisensi.
- Tidak satu pun dari lima candidate dapat membebaskan sebelas slot tertahan,
  mengubah tanggal target menjadi jadwal publik, atau membuat queue unggahan.

## Kondisi penjadwalan

Jadwal publik baru dapat dibuat setelah pemilik menghubungkan/mengaktifkan
integrasi YouTube. Hingga saat itu, `BATCH_04_SCHEDULE_DRAFT.json` tetap
planning-only dan semua 16 slot tetap `DO_NOT_QUEUE`.
