# Batch 04 — keputusan produksi pemilik dan arah visual

**Keputusan awal dicatat:** 6 November 2026
**Pembaruan visual terakhir:** 6 November 2026

## Keputusan yang berlaku sekarang

1. **Lingkup rencana tetap 16 Shorts**, tetapi hanya lima slot yang memiliki
   draf skrip dan review klaim saat ini yang dapat masuk pekerjaan produksi:
   `B04-S02`, `B04-S06`, `B04-S07`, `B04-S15`, dan `B04-S16`.
   Sebelas slot lain tidak memiliki skrip yang memenuhi gerbang sumber; mereka
   tetap `DO_NOT_QUEUE` dan tidak boleh dirender atau dijadwalkan.
2. Pemilik menolak pass visual **original-only** sebagai bentuk visual rilis
   final. Master pass v1/v2 yang hanya memuat diagram dan tipografi tetap
   tersimpan sebagai bukti desain/QC internal, tetapi **bukan candidate rilis**.
3. Untuk lima slot tersebut, bentuk final yang diminta adalah **foto dan footage
   nyata per scene narasi**, dengan potongan aktif, zoom/pan, motion, point text,
   dan caption Remotion seperti setup episode sebelumnya. Grafik orisinal hanya
   menjadi overlay penjelas, bukan seluruh isi layar.
4. Arahan ini mengizinkan **riset, discovery, dan clearance aset pihak ketiga**;
   ia **bukan** clearance otomatis untuk foto, arsip, screenshot, footage stok,
   musik, atau asset Drive apa pun. Setiap file harus memiliki manifest aset
   sendiri dengan lisensi/izin, credit, URL/source, hasil audit reuse, dan status
   `CLEARED` sebelum masuk master baru.
5. Setup teknis boleh memakai pola episode sebelumnya: `OffthreadVideo` untuk
   footage, `Img` + gerak kamera untuk foto, hard cut, scan/cut flash, caption
   per kata/poin, dan overlay kredit. **Asetnya tidak boleh didaur ulang** dari
   episode sebelumnya, folder Drive, atau video yang sudah tayang.
6. Footage stok hanya ilustrasi dan wajib diberi label di layar; foto/arsip
   faktual harus memuat attribution yang diminta pemegang hak. Tidak boleh ada
   visual AI yang menyerupai foto, artefak, surat, jurnal, atau bukti sejarah.
7. Batas etika sebelumnya tetap berlaku:
   - B04-S15 tidak memakai simbol, propaganda, potret, kutipan, atau footage
     Nazi, bahkan jika suatu aset tampak dapat dilisensikan.
   - B04-S06 tidak memakai footage hewan stres/dipaksa dan tidak menggiring ke
     klaim telepati.
   - B04-S07 tidak memakai rekonstruksi manusia purba sebagai bukti.
   - B04-S02 tidak mengejek Frances/Elsie atau menjadikan anak sebagai visual
     eksploitif.
   - B04-S16 tidak memakai scan/cover jurnal tanpa izin yang jelas.
8. Finalisasi publik tetap memerlukan: asset manifest yang cleared, script/VO
   terkunci, caption final, master Remotion baru, QC lulus, verifikasi master
   Drive, metadata, preflight Zernio, dan persetujuan upload eksplisit setelah
   cut final direview. Ini bukan upload publik otomatis.

## Konsekuensi produksi

- Pass berikutnya akan dirancang dengan 3–5 detik visual clip/photo per beat,
  bukan layar diagram statis/monoton.
- Setiap video harus membawa point text singkat yang mengikuti narasi; teks tidak
  boleh menutupi seluruh footage sepanjang durasi.
- Tidak satu pun dari lima kandidat ini membebaskan sebelas slot tertahan,
  mengubah tanggal target menjadi jadwal publik, atau membuat queue unggahan.

## Kondisi penjadwalan

Jadwal publik baru dapat dibuat setelah masing-masing master footage/photo
mencapai gerbang rilis dan pemilik memberi persetujuan upload eksplisit. Hingga
saat itu `BATCH_04_SCHEDULE_DRAFT.json` tetap planning-only dan seluruh 16 slot
berstatus `DO_NOT_QUEUE`.
