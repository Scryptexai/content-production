# Batch 04 — keputusan produksi pemilik dan arah visual

**Keputusan awal dicatat:** 6 November 2026
**Pembaruan visual terakhir:** 30 November 2026

## Keputusan yang berlaku sekarang

1. **Lingkup rencana tetap 16 Shorts**, tetapi hanya lima slot yang memiliki
   draf skrip dan review klaim saat ini yang dapat masuk pekerjaan produksi:
   `B04-S02`, `B04-S06`, `B04-S07`, `B04-S15`, dan `B04-S16`.
   Sebelas slot lain tidak memiliki skrip yang memenuhi gerbang sumber; mereka
   tetap `DO_NOT_QUEUE` dan tidak boleh dirender atau dijadwalkan.
2. Pemilik menolak pass visual **original-only** sebagai bentuk visual rilis
   final. Master pass v1/v2 yang hanya memuat diagram dan tipografi tetap
   tersimpan sebagai bukti desain/QC internal, tetapi **bukan candidate rilis**.
3. Standar visual produksi yang berlaku adalah **scene-specific visual
   storytelling**: setiap shot harus menggambarkan fakta/aksi pada kalimat
   narasi yang sedang dibacakan, bukan sekadar suasana yang tematik. Foto atau
   footage **tidak diwajibkan**. Default yang disetujui adalah ilustrasi
   orisinal berarah-shot yang eksplisit—misalnya top-down lima frame untuk
   “lima foto”, three-quarter kamera dengan pelat bertanda untuk “kamera +
   pelat”, dan macro cutout + peniti untuk penjelasan metode.
4. Setiap beat mendapat shot list konkret sebelum dibuat: `narasi → aksi/objek
   yang terlihat → sudut kamera → gerak kamera → point text`. Target durasi
   shot 3–5 detik dengan hard cut; tidak ada penggunaan b-roll generik karena
   hutan, laptop, kuda, buku, atau suasana “terasa cocok”.
5. Proof `B04-S02-SCENE-SPECIFIC-PROOF` menjadi **patokan kreativitas** untuk
   lima Short: objek ilustratif spesifik, cut aktif, dolly/pan/crop lembut,
   caption narasi, point text singkat, dan label jelas bahwa visual bukan arsip.
   Remotion adalah compositor dan motion system; ia tidak boleh kembali menjadi
   seluruh isi layar berupa diagram abstrak berulang.
6. Aset pihak ketiga hanya boleh dipakai bila benar-benar diperlukan oleh satu
   beat yang spesifik dan sudah cleared; tidak boleh dipilih hanya sebagai
   pengisi visual. Dua footage-review cut terdahulu (S02/S16) dan footage pass
   S06 v1 ditolak untuk alasan kreativitas; mereka bukan referensi rilis.
7. Ilustrasi AI/orisinal harus selalu berlabel `ILUSTRASI AI · BUKAN ARSIP` dan
   tidak boleh meniru foto, artefak, surat, jurnal, wajah, atau bukti sejarah
   nyata. Foto/arsip faktual bila kelak dipakai tetap memerlukan attribution dan
   clearance per-file.
8. Batas etika sebelumnya tetap berlaku:
   - B04-S15 tidak memakai simbol, propaganda, potret, kutipan, atau footage
     Nazi, bahkan jika suatu aset tampak dapat dilisensikan.
   - B04-S06 tidak memakai footage hewan stres/dipaksa dan tidak menggiring ke
     klaim telepati.
   - B04-S07 tidak memakai rekonstruksi manusia purba sebagai bukti.
   - B04-S02 tidak mengejek Frances/Elsie atau menjadikan anak sebagai visual
     eksploitif.
   - B04-S16 tidak memakai scan/cover jurnal tanpa izin yang jelas.
9. Finalisasi publik tetap memerlukan: asset manifest yang cleared, script/VO
   terkunci, caption final, master Remotion baru, QC lulus, verifikasi master
   Drive, metadata, preflight Zernio, dan persetujuan upload eksplisit setelah
   cut final direview. Ini bukan upload publik otomatis.

## Konsekuensi produksi

- Pass berikutnya akan dirancang dengan shot ilustratif konkret 3–5 detik per
  beat, dengan objek dan sudut kamera yang dapat dibaca langsung dari narasi.
- Setiap video membawa point text singkat yang mengikuti narasi; teks tidak boleh
  menggantikan visual, menutupi seluruh shot, atau menjadi diagram abstrak yang
  diulang sepanjang durasi.
- Tidak satu pun dari lima kandidat ini membebaskan sebelas slot tertahan,
  mengubah tanggal target menjadi jadwal publik, atau membuat queue unggahan.

## Kondisi penjadwalan

Jadwal publik baru dapat dibuat setelah masing-masing master footage/photo
mencapai gerbang rilis dan pemilik memberi persetujuan upload eksplisit. Hingga
saat itu `BATCH_04_SCHEDULE_DRAFT.json` tetap planning-only dan seluruh 16 slot
berstatus `DO_NOT_QUEUE`.
