# 06_UPLOAD — dari master jadi YouTube, otomatis lewat antrean

Folder ini bukan video. Ini **instruksi unggah**: judul, hook, deskripsi, tag,
komentar pertama, dan id file Drive untuk tiap episode. Yang mengeksekusi adalah
GitHub Actions (`.github/workflows/youtube-upload.yml`) lewat API Zernio.

```
11_CONTENT/06_UPLOAD/
├── EP01.json            metadata unggah (judul, hook, deskripsi, tags, first_comment,
│   EP02.json             categoryId, drive_file_id, size_bytes, sha256, video, thumbnail)
├── EP03.json
├── thumbs/EP0n_thumbnail.jpg    yang benar-benar dikirim ke YouTube (±0,3 MB, ikut repo)
├── queue/EP0n.json      antrean: satu request berizin final + jadwal masa depan = satu rilis
├── published.json       buku besar: episode yang sudah tayang, ditulis balik oleh job
└── README.md
```

Master MP4 **tidak** ada di Git (17–22 MB per episode). Master tinggal di Drive
folder `video ready`; workflow mengunduhnya sendiri dari `drive_file_id`
(dicoba lewat `gdown`, lalu unduhan langsung `drive.usercontent.google.com` —
karena itu file master harus tetap **anyone with the link → Viewer**).

---

## Status: sudah tayang

| EP | Judul | YouTube |
|---|---|---|
| 01 | 3 Penjaga Masuk Menara di Pulau Flannan. Lampunya Mati, Tak Seorang Pun Keluar. | https://www.youtube.com/watch?v=l-_uCXDQo0g |
| 02 | 9 Pendaki Merobek Tenda dari Dalam, Lalu Lari ke Salju Tanpa Sepatu. | https://www.youtube.com/watch?v=X-OyOWaac_M |
| 03 | 10 Awak Naik Sekoci dari Kapal yang Masih Utuh. Tak Satu Pun Kembali. | https://www.youtube.com/watch?v=C3Bc7HSwyXY |

Diunggah 2026-11-08 oleh workflow, publik, kanal ODDCHAPTER (@oddchapter7).
Ketiganya tercatat di `published.json`. Berkas di `queue/` sekarang berstatus
`published`; kalau ditambah episode baru, buat berkas baru berstatus `requested`.

---

## Kenapa unggahan ini aman walau otomatis

Unggahan ke kanal orang lain tidak bisa dibatalkan dengan `Ctrl+Z`. Karena itu lima
lapis:

1. **Antrean + otorisasi final.** Tidak ada yang diunggah sampai satu berkas
   di `06_UPLOAD/queue/` berstatus `requested` memuat `approved: true`,
   `final_release_authorized: true`, dan catatan otorisasi pemilik.
2. **Waktu yang aman.** Setiap rilis baru wajib mempunyai `scheduledFor` minimal
   90 menit di masa depan dengan `timezone: "Asia/Jakarta"`. Tidak ada fallback
   `publishNow`, sehingga timestamp yang kedaluwarsa tidak bisa berubah menjadi
   tayang langsung.
3. **Satu per satu.** Workflow hanya menerima satu request `requested` dalam satu
   push. Dalam `batch_id` yang sama, setiap slot tertunda harus berjarak **3–5
   jam**; antarbatches pun tidak boleh berjarak kurang dari tiga jam.
4. **Buku besar.** Episode yang sudah tayang tercatat di `published.json`; push
   berikutnya melewatinya. Satu episode, satu unggahan.
5. **Hash master.** sha256 dan ukuran file dicocokkan dengan metadata sebelum
   satu byte pun dikirim. File yang bukan yang disetujui tidak akan diunggah.

Sebelum `--send` menyentuh Drive atau Zernio, `upload_zernio.py` memeriksa gerbang
rilis di atas, lalu ukuran file sama dengan `size_bytes`, sha256 sama dengan
`sha256`, judul ≤ 100 karakter, hook ada di baris pertama deskripsi, deskripsi
≤ 5.000 karakter, tag ≤ 500 karakter gabungan, dan thumbnail JPEG ≤ 2 MB. Satu
saja gagal, unggahan dibatalkan.

---

## Pemasangan sekali jalan

### 1. Pasang tiga secret

Settings → Secrets and variables → Actions → **New repository secret**:

| Nama | Isi | Wajib |
|---|---|---|
| `ZERNIO_API_KEY` | API key dari dashboard Zernio (Settings → API keys) | ya |
| `ZERNIO_YOUTUBE_ACCOUNT_ID` | `accountId` kanal YouTube di Zernio | ya |
| `ZERNIO_PLAYLIST_ID` | id playlist tujuan, kalau mau semua episode masuk satu playlist | tidak |

Cara mengambil `accountId`: di Zernio, hubungkan kanal YouTube dulu
(Accounts → Connect → YouTube), lalu buka `GET /v1/profiles` dengan API key yang
sama:

```bash
curl -s -H "Authorization: Bearer $ZERNIO_API_KEY" \
  https://zernio.com/api/v1/profiles | python3 -m json.tool | grep -i -A3 youtube
```

Yang dicari: `platforms[].platform == "youtube"` → `accountId`. Salin ke secret.
Kalau kanal pernah dilepas dan disambung ulang, `accountId` bisa berubah — perbarui
secret-nya, kalau tidak unggahan akan ditolak Zernio.

### 2. Pasang gerbang persetujuan

Settings → Environments → **New environment** → nama `production` →
centang **Required reviewers** → pilih akun sendiri. Tanpa langkah ini workflow
tetap jalan, tapi tidak ada yang menghentikannya di tengah.

### 3. Unggah otomatis lewat antrean

Tidak ada tombol rilis manual. Setelah pemilik secara eksplisit mengizinkan
**satu** master yang telah lolos semua gate, buat **satu** JSON di `queue/` dan
push file itu sendiri. Jangan membuat request untuk konten yang masih di tahap
riset, naskah, aset, VO, render, QC, atau verifikasi master Drive.

```json
{
  "episode": "B05-S01",
  "status": "requested",
  "approved": true,
  "final_release_authorized": true,
  "authorization_note": "Catat instruksi eksplisit pemilik dan waktu persetujuannya di sini.",
  "visibility": "public",
  "batch_id": "B05",
  "cadence_hours": 4,
  "scheduledFor": "2027-01-15T10:00:00",
  "timezone": "Asia/Jakarta"
}
```

`scheduledFor` harus minimum 90 menit di masa depan ketika job berjalan. Untuk
slot berikutnya dalam `batch_id` yang sama, gunakan jarak 3–5 jam dan lakukan
**push terpisah** untuk setiap request; jangan pernah membuat unggahan batch
serentak. `authorization_note` adalah jejak audit, bukan pengganti instruksi
pemilik. Jangan mengisi `approved` atau `final_release_authorized` tanpa
instruksi itu.

Push file tersebut memicu `.github/workflows/youtube-upload.yml` (jalur
`06_UPLOAD/queue/*.json`). Urutan job:

1. **Validasi gerbang rilis** — otorisasi final, timestamp Asia/Jakarta yang
   benar-benar masih di masa depan, serta jarak 3–5 jam dicek **sebelum** master
   Drive diunduh.
2. **Cek kredensial** — `GET /v1/accounts` + `/v1/profiles`; akun YouTube dicari
   otomatis. Kalau secret `ZERNIO_YOUTUBE_ACCOUNT_ID` kosong atau tidak cocok,
   akun pertama yang ditemukan dipakai, jadi unggahan tetap jalan.
3. **Unduh master dari Drive** memakai `drive_file_id`, lalu **sha256 + ukuran
   dicocokkan**. Bedanya satu byte → berhenti.
4. **Presign + PUT + `POST /v1/posts`** dengan `Idempotency-Key` dari sha256 +
   judul (berlaku 24 jam, jadi timeout yang diulang tidak membuat video kedua;
   409/429/5xx diulang otomatis).
5. **`published.json`** dicatat dan di-commit balik oleh job. Push berikutnya
   melewati episode yang sudah ada di situ — satu episode tidak mungkin tayang
   dua kali. Push oleh `GITHUB_TOKEN` tidak memicu workflow lain, jadi tidak ada
   lingkaran.

`visibility` boleh `public`, `unlisted`, atau `private`; semua tetap memakai
jadwal, otorisasi, dan aturan satu-request-per-push yang sama.

### Idempotensi: mengapa mengulang tidak membuat video kedua

Uji 2026-11-09: EP01 diambil ulang dari Drive (`sha256` cocok), diunggah ke
storage Zernio, lalu `POST /v1/posts` dijalankan lagi dengan `"force": true`.
Hasilnya **post yang sama**, `post_id 6af0954333e414fd437af3ca`,
`https://www.youtube.com/watch?v=l-_uCXDQo0g` — bukan video baru.

Sebabnya `Idempotency-Key` yang diturunkan dari sha256 master + judul: selama
24 jam, request dengan kunci sama mengembalikan post yang sudah ada (HTTP 200).
Ini yang membuat "jalankan ulang karena timeout" aman. Kalau memang ingin video
persis sama terbit dua kali, tunggu lebih dari 24 jam — dan itu hampir selalu
bukan yang diinginkan.

### 4. Validasi lokal tanpa unggah (opsional)

Tidak ada lagi tombol **Run workflow** untuk unggahan langsung. Ia sengaja
hanya dipicu oleh satu file antrean yang dipush, agar final authorization dan
jadwal dapat diaudit. Sebelum push, pemeriksaan yang tidak menyentuh Drive atau
Zernio dapat dijalankan secara lokal:

```bash
cd ODDCHAPTER_BRAND
python3 tools/upload_zernio.py --request 11_CONTENT/06_UPLOAD/queue/B05-S01.json --validate-request
```

Perintah itu hanya memeriksa JSON request; ia tidak mengunggah atau menjadwalkan
apa pun. Jangan membuat file contoh B05-S01 tersebut sampai episode telah melewati
seluruh gate dan pemilik memberi izin rilis eksplisit.

Hasil unggahan yang sah:

- tabel episode/status/tautan di halaman run,
- log JSON di artifact `upload-log-*` (90 hari),
- `published.json` di repo: post id, status, tautan YouTube, judul.

## Unggah dari laptop (kalau tidak mau lewat Actions)

```bash
cd ODDCHAPTER_BRAND
# Hanya setelah satu request queue lengkap dan berizin final telah dibuat:
python3 tools/upload_zernio.py --request 11_CONTENT/06_UPLOAD/queue/EP01.json --validate-request
# Rilis produksi tetap melalui GitHub Actions setelah file yang sama dipush.
```

`--send` langsung tanpa `--request` dan `--all --send` diblokir. Kebijakan ini
mencegah beberapa master terunggah sekaligus atau jadwal lampau berubah menjadi
rilis saat ini. `tools/upload_zernio.py` hanya memakai pustaka standar Python —
tidak perlu `pip install` apa pun. `--media-dir` menunjuk folder berisi
`EP0n_1080x1920_master.mp4` + `EP0n_thumbnail.jpg`; tanpa flag itu, ia mencari di
`10_FILM/remotion/output/episodes/` (butuh thumbnail di folder yang sama, lihat
`10_FILM/upload/`).

---

## Judul dan hook

| EP | Judul (≤100 kar.) | Kar. | Hook — baris pertama deskripsi |
|---|---|---|---|
| 01 | 3 Penjaga Masuk Menara di Pulau Flannan. Lampunya Mati, Tak Seorang Pun Keluar. | 79 | 15 Desember 1900. Lampu menara Flannan Isles tidak dinyalakan, dan 3 penjaganya tidak pernah keluar dari menara itu. |
| 02 | 9 Pendaki Merobek Tenda dari Dalam, Lalu Lari ke Salju Tanpa Sepatu. | 68 | 1 Februari 1959. 9 pendaki merobek tenda mereka dari dalam, lalu berlari ke salju tanpa sepatu. |
| 03 | 10 Awak Naik Sekoci dari Kapal yang Masih Utuh. Tak Satu Pun Kembali. | 69 | 5 Desember 1872. Kapal Mary Celeste ditemukan berlayar tanpa awak. Sekocinya hilang, muatannya masih di palka. |

### Rumusnya, bukan selera

1. **Angka di lima kata pertama.** "3", "9", "10" — bukan "tiga", "sembilan".
   Di feed Shorts judul terpotong sekitar 40 karakter, jadi angka yang harus
   bertahan harus berdiri di depan, bukan di tengah kalimat.
2. **Satu detail mustahil, bukan satu premis.** "Lampunya mati, tak seorang pun
   keluar" lebih kuat daripada "menara misterius". Yang menjual adalah benda
   konkret yang tidak seharusnya begitu.
3. **Dua kalimat pendek, titik di tengah.** Kalimat pertama memasang perangkap,
   kalimat kedua menutupnya. Titik memaksa berhenti sejenak — koma membuat
   pembaca meluncur lewat.
4. **Tanpa "misteri", "ternyata", "fakta mengejutkan", emoji, atau kapital semua.**
   Kata-kata itu sudah dipakai semua kanal, jadi tidak lagi memilih siapa pun.
   `upload_zernio.py` sekarang menegur ketiganya (`::warning::`) saat dry-run.
5. **Hook = kalimat pertama deskripsi, dan harus memuat tanggal atau angka.**
   Yang dibaca orang di bawah judul bukan "Hai semuanya" — dia membaca satu
   kalimat yang membuatnya menekan *more*. Hook yang sama dibuka di detik 0,6
   video, jadi tiga tempat (judul, deskripsi, frame pertama) mengatakan hal yang
   sama dengan kata yang sama.
6. **Pertanyaan disimpan untuk komentar pertama.** Judul memancing dengan fakta,
   kolom komentar dibuka dengan pertanyaan yang benar-benar bisa dijawab orang
   biasa: "kamu akan naik ke menara atau menunggu kapal?" Yang dibeli balasan,
   bukan tayangan.

### Varian cadangan (A/B)

Tiap JSON menyimpan `title_alt` berisi tiga varian: satu bentuk pertanyaan
("Kenapa ...?"), satu bentuk kronologi bertanggal, satu bentuk detail fisik.
Aturan pemakaiannya:

- Video **baru** (< 7 hari): boleh ditukar. Beri satu judul minimal 48 jam agar
  datanya cukup untuk dibandingkan — CTR 24 jam pertama masih terlalu berisik.
- Video **lama**: jangan disentuh. Mengganti judul memutus rekomendasi yang
  sedang berjalan; yang lebih baik adalah memakai varian itu untuk episode baru.
- Yang dibandingkan **CTR impresi**, bukan jumlah tayangan. Tayangan bisa naik
  karena satu komentar viral, bukan karena judulnya.

## Kalau unggahan gagal

| Gejala | Penyebab yang paling sering | Tindakan |
|---|---|---|
| `HTTP 401` di `/media/presign` | `ZERNIO_API_KEY` salah atau sudah dicabut | buat key baru, perbarui secret |
| `HTTP 400 ... accountId` | kanal YouTube belum tersambung / id berubah | cek `GET /v1/profiles`, perbarui secret |
| `ukuran … byte, metadata bilang …` | master di Drive di-render ulang, metadata belum diperbarui | perbarui `size_bytes` + `sha256` di JSON |
| `sha256 … tidak cocok` | unduhan Drive terpotong / file lain | hapus `media/`, jalankan ulang |
| `Drive mengembalikan HTML` | master tidak lagi publik | Drive → klik kanan file → Share → *Anyone with the link* → Viewer |
| `file thumbnail tidak ada` | `thumbs/EP0n_thumbnail.jpg` hilang | salin dari `11_CONTENT/03_THUMBNAIL/EP0n.jpg` |
| `judul … karakter, batas YouTube 100` | judul diedit melewati batas | potong, uji ulang dry-run |
| Video jadi, thumbnail tidak | thumbnail > 2 MB | kompres JPEG; `thumbs/` saat ini ±0,1–0,3 MB |

---

## SB-EP01 (seri baru) — 17 Nov 2026

Metadata: `EP01SB.json` · thumbnail: `thumbs/EP01SB_thumbnail.jpg` (+ `_alt`).

- Video: `EP01_ILLUMINATI_1920x1080_master_v3.mp4` di folder Drive seri
  (`1jSDnEw70IfrqpCn1UVahqB75Tc6hhvJG`, 80.697.815 B, sha256 `02793d6d…`).
- Judul utama (64 karakter):
  “Illuminati Benar-Benar Ada pada 1776. Buktinya Berhenti di 1785.”
  Alternatif ada di `title_alt` (2 judul).
- Format panjang 5:42 — **bukan Shorts**, jadi tanpa `#shorts` di deskripsi.
- Kategori 27 (Education), `containsSyntheticMedia: true`.
- Thumbnail dibuat `tools/make_thumbnail_ep01.py` (1280×720, 2 varian: kolase
  arsip dan potret Weishaupt). Ukiran Weishaupt dari Wikimedia diinversi jadi
  garis ivory di atas ink supaya tidak ada kotak putih di thumbnail gelap.

Alur unggah tetap sama: Actions → **Upload episode to YouTube (Zernio)** →
Run workflow → `episode=EP01SB`, `visibility=public`, `dry_run=false` → setujui
environment `production`.
