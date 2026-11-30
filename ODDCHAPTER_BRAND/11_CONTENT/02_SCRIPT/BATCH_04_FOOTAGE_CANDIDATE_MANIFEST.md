# Batch 04 — manifest kandidat footage stok (belum cleared)

**Dibuat:** 6 November 2026
**Status:** `DISCOVERED · MANUAL REVIEW REQUIRED · 0/31 CLEARED · JANGAN UNDUH/RENDER`

Ini adalah daftar *shortlist* dari discovery Coverr yang dijalankan melalui
workflow repository, bukan daftar aset yang boleh dipakai. Semua kandidat harus
lolos preview manual dan capture halaman lisensi/credit yang berlaku untuk file
spesifik sebelum berubah menjadi `CLEARED`. Tidak ada foto/arsip faktual yang
dipilih pada tahap ini; semua visual akan menjadi footage stok ilustratif,
berlabel jelas di layar.

## Asal dan audit discovery

- Putaran 1: `footage-candidates-batch04.json` (commit bot `9af3666`). Query
  tematik terlalu sempit: hanya kamera, gunting, tulisan, dan kuda yang banyak
  mengembalikan hasil.
- Putaran 2: `footage-candidates-batch04-round2.json` (commit bot `522f22e`).
  Menghasilkan kandidat non-premium 16:9 dari pencarian lebih luas. Workflow
  discovery **tidak mengunduh** satu pun kandidat.
- Mekanisme sumber yang direkam: Coverr API query pada discovery; `objectId`
  adalah `base_filename` yang dipakai API. URL halaman asset individual,
  teks lisensi saat ini, dan credit belum dicapture; karena itu kolom tersebut
  tidak boleh diasumsikan dari label “non-premium”.
- Audit reuse awal dilakukan pada filename seluruh workspace `ODDCHAPTER_BRAND`,
  `footage`, dan `work`, serta isi tracked HEAD (kecuali laporan discovery baru)
  pada 6 November 2026. Kandidat di bawah tidak memiliki filename reuse atau
  tracked-text hit penggunaan/pick yang diketahui. Audit ini **belum** cukup
  untuk clearance final dan harus diulang sesaat sebelum download.
- Penolakan otomatis: semua hasil `user-ai-generation`/`AI-Generated`; semua
  base yang sudah ada di cache atau pick episode lain, termasuk
  `coverr-handwriting-a-note-8044`, `coverr-writing-a-note-4875`,
  `coverr-close-up-of-handwriting-in-notebook`,
  `coverr-local-dutch-newspapers-8257`,
  `coverr-placing-books-on-a-desk-2325`,
  `coverr-mountains-in-fanal-madeira-island-6802`,
  `coverr-science-experiment-6978`,
  `coverr-road-through-the-forest-9785`, dan
  `coverr-a-view-of-a-river-8460`.

## Hak dan penggunaan yang berlaku untuk setiap baris

| Field | Nilai saat ini |
|---|---|
| `kind` | `licensed-stock` kandidat, **bukan** klaim lisensi sudah diverifikasi. |
| `rightsStatus` | `PENDING` untuk seluruh baris. |
| `licenseOrPermission` | `BELUM DICAPTURE`: buka halaman asset individual dan halaman licence saat download; simpan URL, versi/syarat, penggunaan YouTube, transformasi/crop, dan wilayah/durasi bila dibatasi. |
| `credit` | `TBD`: pakai persis credit yang disyaratkan halaman/lisensi. Outro/deskripsi tidak boleh dibuat sebelum field ini terisi. |
| `aiDisclosure` | `N/A` bila preview membuktikan footage nyata. Tolak jika metadata/preview/halaman menyebut AI atau tidak dapat dipastikan. |
| `re-useCheck` | `PENDING RE-RUN BEFORE DOWNLOAD`: awalnya lolos audit lokal yang dijelaskan di atas. |
| `reviewer` / `reviewedAt` | Kosong. Tanpa keduanya kandidat tidak boleh diunduh atau masuk render. |
| Label layar bila lolos | `ILUSTRASI · FOOTAGE STOK` pada kemunculan pertama setiap clip; bukan dokumentasi peristiwa/tokoh asli. |

## Pemetaan candidate per beat

`Source query` mengacu ke daftar discovery yang sudah tersimpan; URL sumber
final masih `PENDING` dan harus menunjuk halaman clip individual saat clearance.
Durasi adalah durasi yang dipulangkan katalog, bukan durasi trim render.

| Asset ID | Episode / beat VO | Kandidat Coverr / source query | Durasi | Pemakaian ilustratif yang diizinkan setelah cleared |
|---|---|---|---:|---|
| `B04-S02-STK-01` | S02 · hook lima foto / suasana Cottingley | `coverr-water-droplets-on-a-branch-7524` · `forest` | 21.2s | Detail hutan/semak, bukan Yorkshire atau lokasi asli. |
| `B04-S02-STK-02` | S02 · kamera + pelat 1920 | `coverr-man-taking-photos-with-a-vintage-camera-2789` · `vintage camera` | 10.4s | Kamera generik; jangan menyebut Gardner/Frances/Elsie di atas visual ini. |
| `B04-S02-STK-03` | S02 · mekanisme bukti foto | `coverr-inspecting-a-camera-lens-1229` · `camera` | 18.0s | Lensa/kamera generik dengan point text `KAMERA ≠ BUKTI OTOMATIS`. |
| `B04-S02-STK-04` | S02 · cutout/paper clue | `coverr-cutting-cardboard-with-scissors-8951` · `scissors` | 15.8s | Kerajinan abstrak; tidak meniru foto peri atau anak asli. |
| `B04-S02-STK-05` | S02 · surat Elsie / penutup | `coverr-pencil-writing-and-erasing-7073` · `paper` | 14.7s | Tulisan generik; bukan surat Elsie dan bukan kutipan surat. |
| `B04-S02-STK-06` | S02 · visual cut tambahan | `coverr-sun-rays-coming-through-the-branches-1767` · `forest` | 21.5s | Atmosfer hutan dengan label stok, tanpa klaim lokasi. |
| `B04-S06-STK-01` | S06 · Hans menjawab / hook | `coverr-white-horse-3376` · `horse` | 11.3s | Kuda bukan Hans; preview wajib cek kondisi tenang dan tanpa stres. |
| `B04-S06-STK-02` | S06 · konteks observasi | `coverr-horse-in-the-ranch-2709` · `horse` | 10.1s | Kuda generik; tolak bila terlihat dipaksa/dikekang. |
| `B04-S06-STK-03` | S06 · subjek membaca petunjuk | `coverr-two-horses-meeting-949` · `horse` | 10.3s | Perilaku netral; tidak boleh dipadankan dengan klaim telepati. |
| `B04-S06-STK-04` | S06 · transisi metode / ilustrasi | `coverr-wooden-horse-sculpture-4079` · `horse` | 10.4s | Objek generik untuk transition, bukan objek sejarah. |
| `B04-S06-STK-05` | S06 · komisi/pengamatan | `coverr-conference-seats-2895` · `science` | 12.8s | Ruang observasi umum; tidak direkonstruksi sebagai pengujian 1904. |
| `B04-S06-STK-06` | S06 · pertanyaan akhir | `coverr-audience-5684` · `meeting` | 13.0s | Pengamat generik; overlay diagram kondisi uji tetap orisinal. |
| `B04-S07-STK-01` | S07 · fragmen / lokasi temuan | `coverr-rocks-covered-in-moss-3033` · `rocks` | 20.5s | Batuan generik; bukan Piltdown atau artefak. |
| `B04-S07-STK-02` | S07 · “terlihat terlalu cocok” | `coverr-red-rocks-in-salta-argentina-4265` · `rocks` | 14.2s | Lanskap batu generik; tanpa klaim lokasi/umur. |
| `B04-S07-STK-03` | S07 · bahan dibandingkan | `coverr-rocky-landscape-in-salta-argentina-9348` · `rocks` | 17.2s | Cut tekstur/material dengan diagram fluor orisinal. |
| `B04-S07-STK-04` | S07 · pemeriksaan bukti | `coverr-picking-up-a-book-from-the-bookshelf-7954` · `books` | 15.6s | Riset umum, bukan buku/arsip asli Piltdown. |
| `B04-S07-STK-05` | S07 · kesimpulan bahan | `coverr-glasses-and-notebooks-on-a-desk-8941` · `books` | 16.9s | Meja catatan generik; overlay `BAHAN MEMBANTAH CERITA`. |
| `B04-S07-STK-06` | S07 · visual cut tambahan | `coverr-misty-rocks-in-salta-argentina-9955` · `rocks` | 12.6s | Batu generik; jangan diperlakukan sebagai spesimen. |
| `B04-S15-STK-01` | S15 · sensasi publikasi | `coverr-queue-to-a-newspaper-store-568` · `newspaper` | 10.7s | Suasana berita generik, bukan *Stern* 1983. |
| `B04-S15-STK-02` | S15 · berita / awal pemeriksaan | `coverr-man-puts-away-his-laptop-and-reads-a-newspaper-3710` · `newspaper` | 20.4s | Koran generik; preview harus bebas simbol/teks yang bermasalah. |
| `B04-S15-STK-03` | S15 · alur publikasi | `coverr-a-printer-at-work-in-the-office-5252` · `printing` | 14.2s | Printer kantor modern, bukan reproduksi pers 1983. |
| `B04-S15-STK-04` | S15 · pemeriksaan bahan / asal-usul | `coverr-looking-at-paperwork-2175` · `paper` | 14.1s | Dokumen generik; preview wajib menolak simbol/teks terbaca bermasalah. |
| `B04-S15-STK-05` | S15 · silang arsip | `coverr-writing-on-a-white-board-3096` · `writing` | 13.4s | Catatan abstrak; tanpa quote/ikonografi Nazi. |
| `B04-S15-STK-06` | S15 · pemeriksaan teliti | `coverr-man-concentrating-7147` · `scissors` | 17.8s | Pengamatan orang generik; tidak boleh direkonstruksi sebagai pemeriksa asli. |
| `B04-S16-STK-01` | S16 · artikel dikirim | `coverr-focused-student-with-digital-devices` · `books` | 11.1s | Menulis/menelaah generik; preview harus membuktikan footage nyata dan layar bebas copyright. |
| `B04-S16-STK-02` | S16 · artikel terbit / baca | `coverr-studying-9024` · `books` | 24.9s | Belajar umum, bukan *Social Text* atau Sokal. |
| `B04-S16-STK-03` | S16 · naskah / jargon | `coverr-typing-on-laptop-5877` · `books` | 27.5s | Laptop generik; crop layar bila teks/brand terbaca. |
| `B04-S16-STK-04` | S16 · alur submit | `coverr-taking-out-books-and-a-laptop-2126` · `books` | 20.3s | Bahan belajar generik; jangan tampilkan cover/jurnal nyata. |
| `B04-S16-STK-05` | S16 · memahami argumen | `coverr-reading-a-book-2378` · `books` | 25.6s | Membaca generik; crop teks/cover jika perlu. |
| `B04-S16-STK-06` | S16 · baca–tinjau–respons | `coverr-flicking-through-a-notebook-7162` · `books` | 22.4s | Notebook generik, bukan manuskrip atau jurnal. |
| `B04-S16-STK-07` | S16 · dialog lintas bidang | `coverr-conference-meeting-9389` · `meeting` | 18.5s | Diskusi umum; tidak menyiratkan rapat editorial asli. |

## Kriteria keputusan per kandidat

Satu kandidat hanya boleh pindah ke `CLEARED` setelah editor mengisi **semua**
di bawah ini di manifest final per episode:

1. URL halaman clip individual, `objectId/base_filename`, judul, dan file hasil
   unduh yang cocok satu sama lain.
2. Capture licence/terms pada tanggal pengambilan dan keputusan tertulis bahwa
   ia mencakup video YouTube komersial/editorial, crop/grade/animasi, serta
   kondisi credit yang diperlukan.
3. Preview manual frame awal/tengah/akhir: sesuai beat, footage nyata, tidak ada
   orang rentan/anak dalam konteks sensitif, logo/brand/teks berhak cipta yang
   dominan, simbol Nazi, dokumen arsip, atau elemen yang mengubah makna narasi.
4. Audit filename, checksum, manifest, public footage cache, Drive, dan output
   episode yang diperbarui pada hari download — hasilnya `NO REUSE`.
5. `reviewer`, tanggal, credit line, label stok, dan VO claim ledger reference
   diisi; kemudian baru spec `picks` boleh dibuat untuk workflow unduh.

Hingga kelima syarat ini dipenuhi, semua 29 asset tetap `PENDING`; tidak ada file
pihak ketiga yang masuk `remotion/public`, tidak ada render baru, dan tidak ada
perubahan `DO_NOT_QUEUE`.
